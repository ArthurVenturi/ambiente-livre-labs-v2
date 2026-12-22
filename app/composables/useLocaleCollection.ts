type CollectionPrefix = 'content' | 'talks'
type LocaleCollectionName<Prefix extends CollectionPrefix> =
  `${Prefix}_en` | `${Prefix}_pt_BR`

export function useLocaleCollection<Prefix extends CollectionPrefix>(prefix: Prefix) {
  const { locale } = useI18n()

  return computed(
    () => `${prefix}_${locale.value.replace('-', '_')}` as LocaleCollectionName<Prefix>,
  )
}
