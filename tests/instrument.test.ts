import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { extractHostname, isLocalOrPrivateHost, resolveHostEnvironment } from '../src/instrument.ts';

describe('instrument (GlitchTip)', () => {
  it("extrait le nom d'hôte sans port ni crochets IPv6", () => {
    assert.equal(extractHostname('api.live.manora-photo.fr:443'), 'api.live.manora-photo.fr');
    assert.equal(extractHostname('[::1]:3000'), '::1');
    assert.equal(extractHostname('prep-api.live.manora-photo.fr, 127.0.0.1'), 'prep-api.live.manora-photo.fr');
  });

  it('détecte les hôtes locaux et IP privées', () => {
    for (const host of ['localhost:3000', '127.0.0.1:10015', '[::1]:3000', '10.0.0.5', '172.16.1.2', '192.168.1.50', 'pi.local']) {
      assert.equal(isLocalOrPrivateHost(host), true, host);
    }
    for (const host of ['api.live.manora-photo.fr', 'prep-api.live.manora-photo.fr', '172.32.0.1', '8.8.8.8']) {
      assert.equal(isLocalOrPrivateHost(host), false, host);
    }
  });

  it("déduit l'environnement selon l'hôte de la requête", () => {
    assert.equal(resolveHostEnvironment('localhost:3000'), null);
    assert.equal(resolveHostEnvironment('127.0.0.1:10015'), null);
    assert.equal(resolveHostEnvironment('prep-api.live.manora-photo.fr'), 'prep');
    assert.equal(resolveHostEnvironment('demo-api.live.manora-photo.fr'), 'demo');
    assert.equal(resolveHostEnvironment('api.live.manora-photo.fr'), 'production');
    assert.equal(resolveHostEnvironment(undefined), 'production');
  });
});
