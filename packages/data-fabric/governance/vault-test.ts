import { SecretVault } from './vault';
import * as assert from 'assert';

async function runTest() {
  console.log('🚀 Starting SecretVault Tests...');

  try {
    const vault = SecretVault.getInstance({ masterKey: 'super-secret-master-key' });
    vault.clear();

    // Test 1: Set and Get
    console.log('Test 1: Set and Get Secret...');
    vault.setSecret('API_KEY', '12345-abcde');
    const apiKey = vault.getSecret('API_KEY');
    assert.strictEqual(apiKey, '12345-abcde', 'API key should be retrieved correctly');
    console.log('✅ Passed');

    // Test 2: Multiple Secrets
    console.log('Test 2: Multiple Secrets...');
    vault.setSecret('OAUTH_TOKEN', 'token-xyz-789');
    vault.setSecret('DB_PASSWORD', 'password123');
    assert.strictEqual(vault.getSecret('OAUTH_TOKEN'), 'token-xyz-789');
    assert.strictEqual(vault.getSecret('DB_PASSWORD'), 'password123');
    console.log('✅ Passed');

    // Test 3: List Secrets
    console.log('Test 3: List Secrets...');
    const secrets = vault.listSecrets();
    assert.ok(secrets.includes('API_KEY'), 'List should contain API_KEY');
    assert.ok(secrets.includes('OAUTH_TOKEN'), 'List should contain OAUTH_TOKEN');
    assert.ok(secrets.includes('DB_PASSWORD'), 'List should contain DB_PASSWORD');
    assert.strictEqual(secrets.length, 3);
    console.log('✅ Passed');

    // Test 4: Delete Secret
    console.log('Test 4: Delete Secret...');
    vault.deleteSecret('API_KEY');
    assert.strictEqual(vault.getSecret('API_KEY'), undefined, 'Deleted secret should be undefined');
    assert.strictEqual(vault.listSecrets().length, 2);
    console.log('✅ Passed');

    // Test 5: Non-existent Secret
    console.log('Test 5: Non-existent Secret...');
    assert.strictEqual(vault.getSecret('NON_EXISTENT'), undefined);
    console.log('✅ Passed');

    console.log('\n🎉 All SecretVault tests passed successfully!');
  } catch (error) {
    console.error('\n❌ Test failed:');
    console.error(error);
    process.exit(1);
  }
}

runTest();
