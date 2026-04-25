import { MeiliSearch } from 'meilisearch'
import { env } from '@/env/server'
import type { SearchableListing } from '@/db/types'

const meili = new MeiliSearch({
  host: env.MEILI_HOST,
  apiKey: env.MEILI_MASTER_KEY,
})

export const indexes = {
  listings: meili.index<SearchableListing>('listings'),
}
