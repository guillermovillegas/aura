use crate::error::{AuraError, AuraResult};
use keyring::Entry;

const SERVICE: &str = "aura";

#[tauri::command]
pub async fn keychain_set(account: String, secret: String) -> AuraResult<()> {
    let entry = Entry::new(SERVICE, &account)
        .map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    entry
        .set_password(&secret)
        .map_err(|e| AuraError::Api(format!("set: {e}")))?;
    Ok(())
}

#[tauri::command]
pub async fn keychain_get(account: String) -> AuraResult<Option<String>> {
    let entry = Entry::new(SERVICE, &account)
        .map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    match entry.get_password() {
        Ok(v) => Ok(Some(v)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(AuraError::Api(format!("get: {e}"))),
    }
}

#[tauri::command]
pub async fn keychain_delete(account: String) -> AuraResult<()> {
    let entry = Entry::new(SERVICE, &account)
        .map_err(|e| AuraError::Api(format!("keychain: {e}")))?;
    let _ = entry.delete_credential();
    Ok(())
}
