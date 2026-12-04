import * as crypto from 'node:crypto';
import {SessionUser, SessionContext} from '../SessionContext';
import {DirectoryAccess, DirectoryFilter} from '../DirectoryAccess';
import {SearchQueryUtils} from '../../../common/SearchQueryUtils';
import {Config} from '../../../common/config/private/Config';
import {ANDSearchQuery, DirectorySearch, SearchQueryDTO, SearchQueryTypes} from '../../../common/entities/SearchQueryDTO';
import {ObjectManagers} from '../ObjectManagers';
import {Logger} from '../../Logger';
import {UserEntity} from './enitites/UserEntity';
import {SQLConnection} from './SQLConnection';

const LOG_TAG = '[SessionManager]';

export class SessionManager {

  public static readonly NO_PROJECTION_KEY = crypto.createHash('sha256').update('No Key').digest('hex').slice(0, 32);

  // Session stamps by user id (see getSessionStamp), so they do not need a DB query per request.
  private stamps = new Map<string, string | null>();
  private stampGeneration = 0;

  private static andQueries(...queries: (SearchQueryDTO | null | undefined)[]): SearchQueryDTO | null {
    const list = queries.filter((q): q is SearchQueryDTO => !SearchQueryUtils.isQueryEmpty(q));
    if (list.length === 0) {
      return null;
    }
    if (list.length === 1) {
      return list[0];
    }
    return {
      type: SearchQueryTypes.AND,
      list
    } as ANDSearchQuery;
  }

  /**
   * Signature of the DB row a session is based on: the user.
   * Sessions are stored in the cookie, a session is only valid while its stamp is unchanged,
   * so deleting or changing the user ends it. Null if the row does not exist.
   */
  public async getSessionStamp(user: SessionUser): Promise<string | null> {
    const key = 'user:' + user.id;
    if (this.stamps.has(key)) {
      return this.stamps.get(key) ?? null;
    }
    const generation = this.stampGeneration;
    const row = await this.loadSessionRow(user);
    const stamp = row ? crypto.createHmac('sha256', Config.Server.sessionSecret.join(''))
      .update(JSON.stringify(row)).digest('hex') : null;
    // do not cache it if the row changed during the query
    if (generation === this.stampGeneration) {
      this.stamps.set(key, stamp);
    }
    return stamp;
  }

  /**
   * Needs to be called after every user change.
   */
  public invalidateSessionCache(): void {
    this.stampGeneration++;
    this.stamps.clear();
  }

  private async loadSessionRow(user: SessionUser): Promise<UserEntity | null> {
    const connection = await SQLConnection.getConnection();
    if (typeof user.id !== 'number') {
      return null;
    }
    const row = await connection.getRepository(UserEntity).findOneBy({id: user.id});
    // confirming the release notes must not end the session
    if (row) {
      delete row.releaseNotesSeenVersion;
    }
    return row;
  }

  /**
   * Calendar-day stamp combining UTC and local dates (SQLite 'now' is UTC, MySQL CURDATE() is server local,
   * and JS mixes both), so relative-date caches refresh across either midnight without a stale window.
   */
  public static getDayKey(): string {
    const now = new Date();
    return now.toISOString().slice(0, 10) + '|' + now.toDateString();
  }

  /**
   * The only place that builds a projection key: buildContext and the cache cleanup (getAllProjections) must agree on it.
   */
  public createProjectionKey(q: SearchQueryDTO | null): string {
    // no projection query, no projection key
    if (!q) {
      return SessionManager.NO_PROJECTION_KEY;
    }
    let canonical = SearchQueryUtils.stringifyForComparison(q);
    // relative dates resolve differently every day, so the cached results do too
    if (SearchQueryUtils.hasRelativeDate(q)) {
      canonical += '|' + SessionManager.getDayKey();
    }
    // the projectionKey columns are 32 characters long
    return crypto.createHash('sha256').update(canonical).digest('hex').slice(0, 32);
  }

  public getProjectionKeyForUser(user: SessionUser): string {
    return this.createProjectionKey(this.getQueryForUser(user));
  }

  public async buildContext(user: SessionUser): Promise<SessionContext> {
    if (ObjectManagers.isReady()) {
      await ObjectManagers.getInstance().onDayChangeIfNeeded();
    }
    const context = new SessionContext();
    const finalQuery = this.getQueryForUser(user);
    context.user = Object.assign(user, {projectionKey: this.createProjectionKey(finalQuery)});

    if (finalQuery) {
      const sm = ObjectManagers.getInstance().SearchManager;
      // Build the Brackets-based query
      context.projectionQuery = await sm.prepareAndBuildWhereQuery(finalQuery);
      context.hasDirectoryProjection = sm.hasDirectoryQuery(finalQuery);
      if (SearchQueryUtils.isQueryEmpty(finalQuery)) {
        Logger.silly(LOG_TAG, 'Empty Projection query.');
      } else {
        Logger.silly(LOG_TAG, 'Projection query: ' + JSON.stringify(finalQuery));
      }
    }

    const dirAccess = this.getDirectoryAccessForUser(user);
    const access: Partial<DirectoryAccess> = {};
    if (dirAccess.allowLists.length > 0) {
      access.allowLists = dirAccess.allowLists;
      access.allowQuery = await this.buildDirectoryFilter(SessionManager.andQueries(
        ...dirAccess.allowLists.map(l => SearchQueryUtils.directoryListToQuery(l))), 'directory allow list');
    }
    if (dirAccess.blockList.length > 0) {
      access.blockList = dirAccess.blockList;
      const blockQuery = SearchQueryUtils.directoryListToQuery(dirAccess.blockList);
      access.notBlockedQuery = await this.buildDirectoryFilter(
        blockQuery ? SearchQueryUtils.negate(blockQuery) : null, 'directory block list');
    }
    context.directoryAccess = new DirectoryAccess(context, access);
    return context;
  }

  async getAvailableUserSessions(): Promise<SessionContext[]> {
    // If authentication is not required, expose the unauthenticated session only
    if (Config.Users.authenticationRequired === false) {
      const user = ObjectManagers.getInstance().UserManager.getUnAuthenticatedUser();
      const ctx = await this.buildContext(user);
      return [ctx];
    }

    // List all users and build a session context for each
    const users = await ObjectManagers.getInstance().UserManager.find({});
    const sessions: SessionContext[] = [];
    for (const u of users as unknown as SessionUser[]) {
      try {
        const ctx = await this.buildContext(u);
        sessions.push(ctx);
      } catch (e) {
        // Log and continue on individual user context build failure to ensure we return other sessions
        Logger.warn(LOG_TAG, 'Failed to build session context for user id=' + u?.id + ': ' + (e as Error)?.message);
      }
    }
    return sessions;
  }

  private async buildDirectoryFilter(query: SearchQueryDTO | null, what: string): Promise<DirectoryFilter> {
    const sm = ObjectManagers.getInstance().SearchManager;
    const directory = query ? await sm.prepareAndBuildWhereQuery(query, true) : null;
    const directories = query ? await sm.prepareAndBuildWhereQuery(query, true, {directory: 'directories'}) : null;
    // fail closed: a list that does not filter directories should not silently expose everything
    if (!directory || !directories) {
      throw new Error('Invalid ' + what + ': ' + JSON.stringify(query));
    }
    return {directory, directories};
  }

  /**
   * Returns the media and the directory allow/block lists combined.
   * Media that is in a not available directory is also not available.
   */
  private getQueryForUser(user: SessionUser): SearchQueryDTO | null {
    const lists = this.getDirectoryListsForUser(user);
    // directoryListToQuery throws on invalid entries.
    // Fail closed: a misconfigured directory list should not silently expose everything
    const block = SearchQueryUtils.directoryListToQuery(lists.block);
    return SessionManager.andQueries(
      this.getMediaQueryForUser(user),
      SearchQueryUtils.directoryListToQuery(lists.allow),
      block ? SearchQueryUtils.negate(block) : null
    );
  }

  private getMediaQueryForUser(user: SessionUser): SearchQueryDTO | null {
    const blockQuery = user.overrideAllowBlockList ? user.blockQuery : Config.Users.blockQuery;
    const allowQuery = user.overrideAllowBlockList ? user.allowQuery : Config.Users.allowQuery;

    return SessionManager.andQueries(
      allowQuery,
      blockQuery && !SearchQueryUtils.isQueryEmpty(blockQuery) ? SearchQueryUtils.negate(blockQuery) : null
    );
  }

  /**
   * Returns the user's own lists if they are overridden, otherwise the global ones from the config.
   */
  private getDirectoryListsForUser(user: SessionUser): { allow: DirectorySearch[], block: DirectorySearch[] } {
    // plain copies, so config objects do not end up in the session
    const copy = (list: DirectorySearch[] | null | undefined): DirectorySearch[] =>
      (list || []).map(d => ({type: d.type, value: d.value, matchType: d.matchType, negate: d.negate}));
    return {
      allow: copy(user.overrideAllowBlockList ? user.allowDirectoryList : Config.Users.allowDirectoryList),
      block: copy(user.overrideAllowBlockList ? user.blockDirectoryList : Config.Users.blockDirectoryList)
    };
  }

  /**
   * A directory is available if it matches every allow list and none of the block list entries.
   */
  private getDirectoryAccessForUser(user: SessionUser): { allowLists: DirectorySearch[][], blockList: DirectorySearch[] } {
    const lists = this.getDirectoryListsForUser(user);
    SearchQueryUtils.validateDirectoryList(lists.allow, 'Directory allow list');
    SearchQueryUtils.validateDirectoryList(lists.block, 'Directory block list');
    const allowLists: DirectorySearch[][] = [];
    if (lists.allow.length > 0) {
      allowLists.push(lists.allow);
    }
    return {allowLists, blockList: lists.block};
  }
}
