import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import {
  fetchCalendarEntries,
  fetchActorDetails,
  fetchExploreItems,
  fetchHomeSection,
  fetchMediaDetailsEnhancements,
  fetchMediaShellDetails,
  fetchMediaDetails,
  fetchSeasonDetails,
  searchCatalog,
} from '@/features/discover/api'
import type {
  CatalogSearchResults,
  CatalogProvider,
  ExploreTabKey,
  ExploreVibeOptions,
  HomeMediaItem,
  HomeSectionKey,
  MediaDetailsEnhancements,
  MediaType,
} from '@/features/discover/types'
import { queryClient } from '@/lib/query/queryClient'
import { i18n } from '@/shared/i18n'
import { resolveSupportedLanguage } from '@/shared/i18n/locales'

export const getDiscoveryLanguageKey = () =>
  resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language) ?? 'en'

export const useDiscoveryLanguage = () => {
  const { i18n: reactiveI18n } = useTranslation()
  return resolveSupportedLanguage(reactiveI18n.resolvedLanguage || reactiveI18n.language) ?? 'en'
}

export const preloadDetailsPageModule = () => import('@/pages/details/DetailsPage')
export const preloadSeasonPageModule = () => import('@/pages/season/SeasonPage')
export const preloadEpisodePageModule = () => import('@/pages/episode/EpisodePage')
export const preloadActorPageModule = () => import('@/pages/actor/ActorPage')

export const prefetchMediaDetailsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
) =>
  queryClient.prefetchQuery({
    queryKey: ['media-shell', provider, mediaType, sourceId, getDiscoveryLanguageKey()],
    queryFn: () => fetchMediaShellDetails(provider, mediaType, sourceId),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
  })

export const prefetchMediaEnhancementsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
) =>
  queryClient.prefetchQuery({
    queryKey: ['media-enhancements', provider, mediaType, sourceId, getDiscoveryLanguageKey()],
    queryFn: () => fetchMediaDetailsEnhancements(provider, mediaType, sourceId),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
  })

export const prefetchSeasonDetailsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
  seasonNumber: number,
) =>
  queryClient.prefetchQuery({
    queryKey: ['season', provider, mediaType, sourceId, seasonNumber, getDiscoveryLanguageKey()],
    queryFn: () => fetchSeasonDetails(provider, mediaType, sourceId, seasonNumber),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
  })

export const prefetchActorDetailsQuery = (sourceId: string) =>
  queryClient.prefetchQuery({
    queryKey: ['person', sourceId, getDiscoveryLanguageKey()],
    queryFn: () => fetchActorDetails(sourceId),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  })

export const useHomeSectionSuspenseQuery = (sectionKey: HomeSectionKey) =>
  useSuspenseQuery({
    queryKey: ['home', 'section', sectionKey, useDiscoveryLanguage()],
    queryFn: () => fetchHomeSection(sectionKey),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  })

export const useMediaDetailsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
  enabled = true,
) =>
  useQuery({
    queryKey: ['media', provider, mediaType, sourceId, useDiscoveryLanguage()],
    queryFn: () => fetchMediaDetails(provider, mediaType, sourceId),
    enabled,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
    refetchOnMount: false,
    refetchOnReconnect: false,
  })

export const useMediaShellDetailsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
  enabled = true,
) =>
  useQuery({
    queryKey: ['media-shell', provider, mediaType, sourceId, useDiscoveryLanguage()],
    queryFn: () => fetchMediaShellDetails(provider, mediaType, sourceId),
    enabled,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
    refetchOnMount: false,
    refetchOnReconnect: false,
  })

export const useMediaDetailsEnhancementsSuspenseQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
) =>
  useSuspenseQuery<MediaDetailsEnhancements>({
    queryKey: ['media-enhancements', provider, mediaType, sourceId, useDiscoveryLanguage()],
    queryFn: () => fetchMediaDetailsEnhancements(provider, mediaType, sourceId),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
  })

export const useSeasonDetailsQuery = (
  provider: CatalogProvider,
  mediaType: MediaType,
  sourceId: string,
  seasonNumber: number,
  enabled = true,
) =>
  useQuery({
    queryKey: ['season', provider, mediaType, sourceId, seasonNumber, useDiscoveryLanguage()],
    queryFn: () => fetchSeasonDetails(provider, mediaType, sourceId, seasonNumber),
    enabled,
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 45,
    refetchOnMount: false,
    refetchOnReconnect: false,
  })

export const useCatalogSearchQuery = (query: string, page = 1) =>
  useQuery<CatalogSearchResults>({
    queryKey: ['search', query, page, useDiscoveryLanguage()],
    queryFn: () => searchCatalog(query, page),
    enabled: query.trim().length >= 3,
    staleTime: 1000 * 60 * 3,
    gcTime: 1000 * 60 * 10,
  })

export const useCatalogSearchSuspenseQuery = (query: string, page = 1) =>
  useSuspenseQuery<CatalogSearchResults>({
    queryKey: ['search', query, page, useDiscoveryLanguage()],
    queryFn: () => searchCatalog(query, page),
    staleTime: 1000 * 60 * 3,
    gcTime: 1000 * 60 * 10,
  })

export const useCalendarEntriesQuery = (month: string) =>
  useQuery({
    queryKey: ['calendar', month, useDiscoveryLanguage()],
    queryFn: () => fetchCalendarEntries(month),
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  })

export const useExploreItemsQuery = (
  tab: ExploreTabKey,
  favourites: HomeMediaItem[] = [],
  favouriteActorIds: string[] = [],
  vibeOptions?: ExploreVibeOptions,
) =>
  useQuery({
    queryKey: ['explore', tab, favourites.map((item) => item.id).join('|'), favouriteActorIds.join('|'), vibeOptions, useDiscoveryLanguage()],
    queryFn: () => fetchExploreItems(tab, favourites, favouriteActorIds, vibeOptions),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  })

export const useActorDetailsQuery = (sourceId: string, enabled = true) =>
  useQuery({
    queryKey: ['person', sourceId, useDiscoveryLanguage()],
    queryFn: () => fetchActorDetails(sourceId),
    enabled,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnReconnect: false,
  })
