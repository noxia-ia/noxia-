import fs from 'node:fs';

const action = fs.readFileSync('src/app/dashboard/settings/actions.ts', 'utf8');
const form = fs.readFileSync('src/components/settings/SettingsForms.tsx', 'utf8');
const page = fs.readFileSync('src/app/dashboard/settings/page.tsx', 'utf8');

if (!action.includes('const { supabase, user } = await session();')) throw new Error('deletion does not derive user from authenticated session');
if (!action.includes('confirmation !== "SUPPRIMER MON COMPTE"')) throw new Error('deletion lacks explicit confirmation');
if (!action.includes('admin.auth.admin.deleteUser')) throw new Error('deletion does not use server-side auth deletion');
if (!action.includes('removeAllForUser(user.id)')) throw new Error('provider-aware media cleanup is not scoped to current user');
if (!action.includes('removeAllGeneratedFilesForUser(user.id)')) throw new Error('generated documents are not removed before account deletion');
if (!action.includes('removeAllAttachmentsForUser(user.id)')) throw new Error('chat attachments are not removed before account deletion');
if (!form.includes('deleteAccountAction')) throw new Error('delete form is not wired');
if (!form.includes('SUPPRIMER MON COMPTE')) throw new Error('delete form does not require exact confirmation');
if (!page.includes('<DeleteAccountForm labels={labels} />')) throw new Error('delete form is not rendered in settings');
console.log('account-deletion-security: OK');
