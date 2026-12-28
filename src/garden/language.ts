import type { Language } from './rounds'

export const languages=['en','zh','ur'] as const
export const locale={
  en:{name:'English',short:'English',tag:'en',dir:'ltr',brand:'Math Buddy'},
  zh:{name:'繁體中文（廣東話）',short:'繁中',tag:'zh-HK',dir:'ltr',brand:'數學夥伴'},
  ur:{name:'اردو',short:'اردو',tag:'ur-PK',dir:'rtl',brand:'ریاضی کا ساتھی'},
} as const

export function translate(lang:Language){
  return (en:string,zh:string,ur:string)=>({en,zh,ur})[lang]
}

// Isolate equations from surrounding RTL prose while leaving numerals unchanged.
export function formula(text:string,lang:Language) {
  return lang==='ur'?'\u2066'+text+'\u2069':text
}

