
// This key and salt should be stored securely and not hardcoded in a real application.
// For this offline-first example, we define them here.
const SECRET_KEY = 'alpha-digitronix-solutions-secret-key';
const SALT = 'a-unique-salt-for-the-app';

// --- Key Derivation ---
async function getCryptoKey(): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        encoder.encode(SECRET_KEY),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: encoder.encode(SALT),
            iterations: 100000,
            hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
    );
}

// --- Encryption ---
export async function encrypt(text: string): Promise<string> {
    try {
        const key = await getCryptoKey();
        const encodedText = new TextEncoder().encode(text);
        
        // The IV should be unique for each encryption
        const iv = window.crypto.getRandomValues(new Uint8Array(12));

        const encryptedData = await window.crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv,
            },
            key,
            encodedText
        );

        // Combine IV and encrypted data for storage
        const combined = new Uint8Array(iv.length + encryptedData.byteLength);
        combined.set(iv, 0);
        combined.set(new Uint8Array(encryptedData), iv.length);

        // Return as a Base64 string for easy storage
        return btoa(String.fromCharCode.apply(null, Array.from(combined)));
    } catch (error) {
        console.error('Encryption failed:', error);
        throw new Error('Could not encrypt data.');
    }
}

// --- Decryption ---
export async function decrypt(encryptedBase64: string): Promise<string> {
    try {
        const key = await getCryptoKey();
        
        // Decode the Base64 string back to a Uint8Array
        const combined = new Uint8Array(Array.from(atob(encryptedBase64), c => c.charCodeAt(0)));
        
        // Extract the IV and the encrypted data
        const iv = combined.slice(0, 12);
        const encryptedData = combined.slice(12);

        const decryptedData = await window.crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv,
            },
            key,
            encryptedData
        );

        return new TextDecoder().decode(decryptedData);
    } catch (error) {
        console.error('Decryption failed:', error);
        // This can happen if the key is wrong or the data is corrupt
        throw new Error('Could not decrypt data.');
    }
}