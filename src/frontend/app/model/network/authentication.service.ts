import { Injectable, computed, inject, signal } from '@angular/core';
import {UserDTO, UserRoles} from '../../../../common/entities/UserDTO';
import {UserService} from './user.service';
import {LoginCredential} from '../../../../common/entities/LoginCredential';
import {Config} from '../../../../common/config/public/Config';
import {NetworkService} from './network.service';
import {ErrorCodes, ErrorDTO} from '../../../../common/entities/Error';
import {getInjectedUser} from '../server-inject';

@Injectable({providedIn: 'root'})
export class AuthenticationService {
  private userService = inject(UserService);

  private readonly currentUser = signal<UserDTO | null>(null);
  public readonly user = this.currentUser.asReadonly();
  public readonly isAuthenticated = computed((): boolean =>
    Config.Users.authenticationRequired === false || !!this.user()
  );
  // the user logged out (not: the session ended), so the login page does not take them back to where they were
  public loggedOutByUser = false;
  public readonly isAdmin = computed((): boolean => this.isAuthorized(UserRoles.Admin));

  constructor() {
    const networkService = inject(NetworkService);

    // Picking up the session. Its cookie is httpOnly, so JS can't check if it exists: always ask the server.
    if (this.isAuthenticated() === false) {
      const injectedUser = getInjectedUser();
      if (typeof injectedUser !== 'undefined') {
        this.currentUser.set(injectedUser);
      }
      // the request goes through the error interceptor, which injects this service: send it once this constructor is done
      queueMicrotask(() => this.getSessionUser().catch(console.error));
    } else {
      if (Config.Users.authenticationRequired === false) {
        this.currentUser.set({
          name: UserRoles[Config.Users.unAuthenticatedUserRole],
          role: Config.Users.unAuthenticatedUserRole,
        } as UserDTO);
      }
    }

    networkService.addGlobalErrorHandler((error: ErrorDTO) => {
      if (error.code === ErrorCodes.NOT_AUTHENTICATED) {
        this.currentUser.set(null);
        return true;
      }
      if (error.code === ErrorCodes.NOT_AUTHORISED) {
        // the error interceptor logs out
        return true;
      }
      return false;
    });
  }

  public async login(credential: LoginCredential): Promise<UserDTO> {
    const user = await this.userService.login(credential);
    this.loggedOutByUser = false;
    this.currentUser.set(user);
    return user;
  }

  public isAuthorized(role: UserRoles): boolean {
    const user = this.user();
    return !!user && user.role >= role;
  }

  public readonly canSearch = computed((): boolean => Config.Search.enabled && this.isAuthorized(UserRoles.Guest));

  /**
   * @param reason why the session ended; none when the user logs out
   */
  public async logout(reason?: ErrorCodes): Promise<void> {
    this.loggedOutByUser = reason === undefined;
    await this.userService.logout();
    this.currentUser.set(null);
  }

  private async getSessionUser(): Promise<void> {
    try {
      this.currentUser.set(await this.userService.getSessionUser());
    } catch (error) {
      console.error(error);
    }
  }
}
