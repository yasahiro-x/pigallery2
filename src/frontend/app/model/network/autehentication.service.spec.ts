import {inject, TestBed} from '@angular/core/testing';
import {UserService} from './user.service';
import {UserDTO} from '../../../../common/entities/UserDTO';
import {LoginCredential} from '../../../../common/entities/LoginCredential';
import {AuthenticationService} from './authentication.service';
import {NetworkService} from './network.service';
import {VersionService} from '../version.service';
import {NavigationService} from '../navigation.service';

class MockUserService {
  public login(): Promise<UserDTO> {
    return Promise.resolve({name: 'testUserName'} as UserDTO);
  }

  public async getSessionUser(): Promise<UserDTO | null> {
    return null;
  }

  public async logout(): Promise<string> {
    return 'ok';
  }
}

class MockNetworkService {
  addGlobalErrorHandler(): void {
    // mock fn
  }
}

class MockNavigationService {
  toError(): Promise<boolean> {
    return Promise.resolve(true);
  }
}

describe('AuthenticationService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        VersionService,
        {provide: NetworkService, useClass: MockNetworkService},
        {provide: UserService, useClass: MockUserService},
        {provide: NavigationService, useClass: MockNavigationService},
        AuthenticationService,
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should call UserDTO service login', inject(
      [AuthenticationService, UserService],
      async (authService: AuthenticationService, userService: UserService) => {
        vi.spyOn(userService, 'login');

        expect(userService.login).not.toHaveBeenCalled();
        await authService.login({} as LoginCredential);
        expect(userService.login).toHaveBeenCalled();
      }
  ));

  it('should have NO Authenticated use', inject(
      [AuthenticationService],
      (authService: AuthenticationService) => {
        expect(authService.user()).toBe(null);
        expect(authService.isAuthenticated()).toBe(false);
      }
  ));

  it('should have Authenticated use', inject(
      [AuthenticationService],
      async (authService: AuthenticationService) => {
        await authService.login({} as any);
        expect(authService.user()).not.toBe(null);
        expect(authService.isAuthenticated()).toBe(true);
      }
  ));

  describe('logout', () => {
    it('should log out the user', inject(
      [AuthenticationService, UserService],
      async (authService: AuthenticationService, userService: UserService) => {
        // let the session pickup of the service constructor finish first
        await new Promise(resolve => setTimeout(resolve, 0));
        await authService.login({} as LoginCredential);
        vi.spyOn(userService, 'logout');
        vi.spyOn(userService, 'getSessionUser');
        await authService.logout();
        expect(userService.logout).toHaveBeenCalled();
        expect(userService.getSessionUser).not.toHaveBeenCalled();
        expect(authService.user()).toBe(null);
      }
    ));
  });
});
