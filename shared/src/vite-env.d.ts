/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH0_DOMAIN?: string;
  readonly VITE_AUTH0_CLIENT_ID?: string;
  readonly VITE_AUTH0_AUDIENCE?: string;
  readonly VITE_AUTH0_REDIRECT_URI?: string;
  
  readonly VITE_AUTH0_PBC_DOMAIN?: string;
  readonly VITE_AUTH0_PBC_CLIENT_ID?: string;
  readonly VITE_AUTH0_PBC_AUDIENCE?: string;
  readonly VITE_AUTH0_PBC_REDIRECT_URI?: string;
  
  readonly VITE_AUTH0_LIFEWISE_DOMAIN?: string;
  readonly VITE_AUTH0_LIFEWISE_CLIENT_ID?: string;
  readonly VITE_AUTH0_LIFEWISE_AUDIENCE?: string;
  readonly VITE_AUTH0_LIFEWISE_REDIRECT_URI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
