/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  /** "1" ise sunucu yerine tarayıcıdaki örnek kayıtlar kullanılır */
  readonly VITE_TANITIM?: string;
}
