import * as chai from 'chai';

const should = chai.should();

export class RouteTestingHelper {


  /**
   * Check if the result sent to UI is a valid user object
   * @param result
   * @param user
   */
  public static shouldBeValidUIUser = (result: any, user: any) => {

    result.should.have.status(200);
    result.body.should.be.a('object');
    should.equal(result.body.error, null);
    const {...u} = result.body.result;
    // Ensure sensitive fields are not leaked
    (u as any).should.not.have.property('password');
    // Ensure server does not leak internal allow/block queries
    (u as any).should.not.have.property('allowQuery');
    (u as any).should.not.have.property('blockQuery');
    (u as any).should.not.have.property('overrideAllowBlockList');

    // Check core identity fields
    (u as any).should.have.property('name', user.name);
    (u as any).should.have.property('role', user.role);
    if (typeof user.id !== 'undefined') {
      (u as any).should.have.property('id', user.id);
    }
    // projectionKey may be present; if present, ensure it is a non-empty string
    if (typeof (u as any).projectionKey !== 'undefined') {
      (u as any).projectionKey.should.be.a('string');
      ((u as any).projectionKey as string).length.should.be.greaterThan(0);
    }
    u.should.deep.equal(user);
  };
}
