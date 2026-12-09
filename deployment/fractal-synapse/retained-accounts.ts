import type { PoolClient } from 'pg';
import accounts from './fixtures/demo-accounts.json' with { type: 'json' };

// Preserve the released installation's implicit roles only for identities
// already linked by its original issuer. Never match an account by email.
export async function preserveRecordedAuthorities(transaction: PoolClient, workspaceId: string, issuer: string) {
  for (const account of Object.values(accounts)) {
    const { username, provider, displayName, capabilities, teamIds } = account;
    const existing = await transaction.query(
      'SELECT 1 FROM participant_identities WHERE participant_id = $1 AND provider = $2 AND issuer = $3 AND revoked_at IS NULL',
      [username, provider, issuer]);
    if (!existing.rowCount) continue;

    const added = await transaction.query(
      'INSERT INTO workspace_participants (id, workspace_id, display_name) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
      [username, workspaceId, displayName]);
    if (!added.rowCount) continue;

    if ('requireHolding' in account && account.requireHolding) {
      const holding = await transaction.query(
        "SELECT 1 FROM memberships WHERE workspace_id = $1 AND participant_id = $2 AND class = $3 AND state = 'active'",
        [workspaceId, username, account.chamber]);
      if (!holding.rowCount) continue;
    }

    const grant = "INSERT INTO authority_grants (id, workspace_id, participant_id, team_id, capabilities, issued_by, reason) " +
      "VALUES ($1,$2,$3,$4,$5,$3,'Retained installation authority') ON CONFLICT DO NOTHING";
    await transaction.query(grant, ['retained_authority_' + username, workspaceId, username, null, capabilities]);
    for (const team of teamIds) {
      await transaction.query(grant, ['retained_authority_' + username + '_' + team, workspaceId, username, team, ['workspace:read']]);
    }
  }
}
