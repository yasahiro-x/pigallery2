// Deleting a photo from the lightbox (rewrite fork).
// Runs in the admin-config project (after the other tests): its folder would show up in their gallery root.
import * as fs from 'node:fs';
import * as path from 'node:path';
import {randomUUID} from 'node:crypto';
import {expect, test} from '@playwright/test';
import sharp from 'sharp';
import {asNormalUser, expectLightboxPhoto} from './helpers';

const MEDIA = path.join(__dirname, 'media');

test.describe('Delete', () => {
  // The tests run in parallel on one server: every test deletes from its own folder of generated photos (no metadata,
  // so no search of another test finds them), and removes the folder afterwards.
  let dir: string;
  const photos = ['first.jpg', 'second.jpg'];

  test.beforeEach(async () => {
    dir = 'zz e2e delete ' + randomUUID();
    fs.mkdirSync(path.join(MEDIA, dir));
    for (const p of photos) {
      // large enough for the lightbox to show the photo itself, not a thumbnail
      await sharp({create: {width: 2400, height: 1600, channels: 3, background: '#4a7'}}).jpeg().toFile(path.join(MEDIA, dir, p));
    }
  });

  test.afterEach(() => {
    fs.rmSync(path.join(MEDIA, dir), {recursive: true, force: true});
  });

  test('Delete should remove the photo after the confirmation and show the next one', async ({page}) => {
    await page.goto('/gallery/' + encodeURIComponent(dir));
    const grid = page.locator('app-gallery-grid .photo-link > img');
    await expect(grid).toHaveCount(2);
    await page.locator('.photo-link > img[alt="first.jpg"]').click();
    await expectLightboxPhoto(page, 'first.jpg');
    await expect(page.locator('app-lightbox-controls #rightArrow')).toBeVisible();

    // cancel keeps it
    await page.locator('app-lightbox-controls #delete-media').click();
    const dialog = page.locator('modal-container');
    await expect(dialog).toContainText('first.jpg');
    await dialog.getByRole('button', {name: 'Cancel'}).click();
    await expect(dialog).toHaveCount(0);
    expect(fs.existsSync(path.join(MEDIA, dir, 'first.jpg'))).toBe(true);

    // the Delete key asks with the same dialog
    await page.keyboard.press('Delete');
    await expect(dialog).toContainText('first.jpg');
    const deleted = page.waitForResponse(res => res.request().method() === 'DELETE');
    await dialog.getByRole('button', {name: 'Delete'}).click();
    expect((await deleted).ok()).toBe(true);

    await expect(page).toHaveURL(url => url.searchParams.get('p') === 'second.jpg');
    await expectLightboxPhoto(page, 'second.jpg');
    expect(fs.existsSync(path.join(MEDIA, dir, 'first.jpg'))).toBe(false);

    await page.keyboard.press('Escape');
    await expect(grid).toHaveCount(1);
    await expect(grid.first()).toHaveAttribute('alt', 'second.jpg');

    // a fresh page load (from the browser's cached listing too) does not bring it back
    await page.reload();
    await expect(grid).toHaveCount(1);
  });

  test.describe('as a normal user', () => {
    test.use(asNormalUser);

    test('Delete should not be offered to a normal user', async ({page}) => {
      await page.goto('/gallery/' + encodeURIComponent(dir) + '?p=first.jpg');
      await expectLightboxPhoto(page, 'first.jpg');
      await expect(page.locator('app-lightbox-controls #rightArrow')).toBeVisible();
      await expect(page.locator('app-lightbox-controls #delete-media')).toHaveCount(0);
    });
  });
});
