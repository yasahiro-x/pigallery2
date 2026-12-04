import {inject, TestBed} from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {NetworkService} from './network.service';
import {UserService} from './user.service';
import {LoginCredential} from '../../../../common/entities/LoginCredential';
import {LoadingBarService} from '@ngx-loading-bar/core';
import {VersionService} from '../version.service';
import {provideHttpClient, withXhr} from '@angular/common/http';

describe('UserService', (): void => {
  beforeEach((): void => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [
        VersionService,
        UserService,
        LoadingBarService,
        NetworkService,
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
    ]
});
  });

  it('should call postJson at login', inject(
      [UserService, NetworkService],
      async (
          userService: UserService,
          networkService: NetworkService
      ): Promise<void> => {
        vi.spyOn(networkService, 'postJson').mockImplementation(() => Promise.resolve(undefined));
        const credential = new LoginCredential('name', 'pass');
        await userService.login(credential);
        expect(networkService.postJson).toHaveBeenCalled();
        expect((networkService.postJson as any).mock.calls[0]).toEqual([
          '/user/login',
          {loginCredential: credential},
        ]);
      }
  ));

  it('should call getJson at getSessionUser', inject(
      [UserService, NetworkService],
      async (
          userService: UserService,
          networkService: NetworkService
      ): Promise<void> => {
        vi.spyOn(networkService, 'getJson').mockImplementation(() => Promise.resolve(undefined));
        await userService.getSessionUser();
        expect(networkService.getJson).toHaveBeenCalled();
        expect((networkService.getJson as any).mock.calls[0]).toEqual([
          '/user/me',
        ]);
      }
  ));
});

