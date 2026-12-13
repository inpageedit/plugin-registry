import type en from './locales/en.json'

export type Translate = (key: keyof typeof en) => string
