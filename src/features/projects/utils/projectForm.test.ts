import { describe, expect, it } from 'vitest'

import type { ArtistSummaryDto } from '../models/ArtistSummaryDto'
import { createEmptyTrack, type ProjectDraft, type TrackDraft } from '../models/ProjectDraft'
import { ProjectType } from '../models/ProjectType'

import { isTracklistEmpty, replaceTracksFromSpotify, validateStep3 } from './projectForm'

const orelsan = { id: 'a1', name: 'Orelsan' } as ArtistSummaryDto
const stromae = { id: 'a2', name: 'Stromae' } as ArtistSummaryDto

const manualTracks: TrackDraft[] = [1, 2, 3].map(trackNumber => ({
  trackNumber,
  name: `Titre manuel ${trackNumber}`,
  interpreters: [stromae],
  featurings: [orelsan],
}))

function albumDraft(tracks: TrackDraft[]): ProjectDraft {
  return {
    name: 'Civilisation',
    releaseDate: '2021-11-19',
    type: ProjectType.ALBUM,
    category: '',
    zone: '',
    coverLink: '',
    artists: [orelsan],
    tracks,
  }
}

describe('isTracklistEmpty', () => {
  it('givenNoTrack_whenChecked_thenTracklistIsEmpty', () => {
    expect(isTracklistEmpty([])).toBe(true)
  })

  it('givenOnlyBlankTracks_whenChecked_thenTracklistIsEmpty', () => {
    expect(isTracklistEmpty([createEmptyTrack(1), createEmptyTrack(2)])).toBe(true)
  })

  it('givenManualTracks_whenChecked_thenTracklistIsNotEmpty', () => {
    expect(isTracklistEmpty(manualTracks)).toBe(false)
  })
})

describe('replaceTracksFromSpotify', () => {
  it('givenAlbumWithManualTracks_whenReplaced_thenOnlyDraftTracksRemain', () => {
    const draft = albumDraft(manualTracks)

    const result = replaceTracksFromSpotify(draft, ['L’odeur de l’essence', 'Shonen'])

    expect(result.tracks).toEqual([
      { trackNumber: 1, name: 'L’odeur de l’essence', interpreters: [orelsan], featurings: [] },
      { trackNumber: 2, name: 'Shonen', interpreters: [orelsan], featurings: [] },
    ])
    expect(result.name).toBe(draft.name)
    expect(draft.tracks).toBe(manualTracks)
  })

  it('givenSingleWithOneTrack_whenReplaced_thenItStillHasOneTrack', () => {
    const draft = { ...albumDraft([manualTracks[0]]), type: ProjectType.SINGLE }

    const result = replaceTracksFromSpotify(draft, ['Jour meilleur', 'Bonus'])

    expect(result.tracks).toEqual([
      { trackNumber: 1, name: 'Jour meilleur', interpreters: [orelsan], featurings: [] },
    ])
  })

  it('givenEmptyTracklist_whenReplaced_thenDraftTracksAreAdded', () => {
    const result = replaceTracksFromSpotify(albumDraft([]), ['Shonen'])

    expect(result.tracks.map(track => track.name)).toEqual(['Shonen'])
  })
})

describe('validateStep3', () => {
  it('givenAlbumWithoutTracks_whenSaved_thenMinimumOneTrackIsRequired', () => {
    expect(validateStep3(albumDraft([]))).toBe('Au moins un titre est requis.')
  })
})
