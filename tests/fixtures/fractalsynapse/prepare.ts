import { resolveLockedProfile, profileFile } from '@fractalsynapse/treeseed/profile';
import { migrateProfile } from '@fractalsynapse/treeseed/runtime';
import { readLocalConfig } from '../../../packages/runtime/src/local-config.ts';
import { prepareFractalSynapse } from './fixtures.ts';
import { fractalSynapseWorkspaceId } from './profile.ts';

const config = readLocalConfig();
if (config.hosted || config.demoWorkspaceId !== fractalSynapseWorkspaceId) {
  throw new Error('Select the Fractal Synapse audit workspace before provisioning fixture data.');
}

const plan = await resolveLockedProfile(profileFile(process.cwd(), 'cooperative'));
const installation = plan.plugins.find(({ manifest }) => manifest.id === 'teamseed-installation');
if (!installation?.plugin?.prepare) throw new Error('The fixture requires the TeamSeed installation plugin.');

// Substitute preparation only in this test process. The app still reads and serves its reviewed profile.
installation.plugin = {
  ...installation.plugin,
  prepare: (transaction, ctx) => prepareFractalSynapse(ctx.publishingDataAccess, transaction, config),
};
await migrateProfile(plan);
