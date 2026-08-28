// image resizer/converter: https://www.birme.net/?target_width=550&target_height=550&auto_focal=false&image_format=webp
// width/height: 130/200 (ratio 11/17) to webp

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../utils/supabase'

const TYPE_ORDER = { album: 0, benefit: 1 }
const typeRank = type => TYPE_ORDER[type] ?? 2

function resolveImage (idol, image) {
  if (!image) return image
  if (/^https?:\/\//i.test(image) || image.startsWith('/')) return image
  return `/images/${idol}/${image}`
}

function distinctSorted (rows, field) {
  return [...new Set(rows.map(r => r[field]).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  )
}

function groupByIdol (rows, field) {
  const map = {}
  rows.forEach(row => {
    if (!row.idol || !row[field]) return
    if (!map[row.idol]) map[row.idol] = new Set()
    map[row.idol].add(row[field])
  })
  Object.keys(map).forEach(idol => {
    map[idol] = [...map[idol]].sort((a, b) => a.localeCompare(b))
  })
  return map
}

function buildDatabase (rows) {
  const database = {}

  rows.forEach(row => {
    const {
      id,
      idol,
      category,
      album,
      image,
      description,
      type,
      owned,
      priority
    } = row
    if (!idol) return

    if (!database[idol]) database[idol] = { categories: [] }

    let categoryObj = database[idol].categories.find(c => c.name === category)
    if (!categoryObj) {
      categoryObj = { name: category, sections: [] }
      database[idol].categories.push(categoryObj)
    }

    let sectionObj = categoryObj.sections.find(s => s.name === album)
    if (!sectionObj) {
      sectionObj = { name: album, cards: [] }
      categoryObj.sections.push(sectionObj)
    }

    sectionObj.cards.push({
      id,
      image: resolveImage(idol, image),
      description,
      type,
      owned,
      priority
    })
  })

  Object.values(database).forEach(idolObj => {
    idolObj.categories.forEach(cat => {
      cat.sections.forEach(section => {
        section.cards.sort((a, b) => {
          const rankDiff = typeRank(a.type) - typeRank(b.type)
          if (rankDiff !== 0) return rankDiff
          if (a.type !== b.type)
            return (a.type || '').localeCompare(b.type || '')
          return (a.description || '').localeCompare(b.description || '')
        })
      })
    })
  })

  return database
}

export default function UsePhotocards () {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
    categories: [],
    albums: [],
    types: [],
    categoriesByIdol: {},
    albumsByIdol: {}
  })

  const fetchPhotocards = useCallback(() => {
    setState(prev => ({ ...prev, loading: true }))
    supabase
      .from('photocards')
      .select('*')
      .order('id', { ascending: true })
      .then(({ data, error }) => {
        if (error)
          setState(prev => ({ ...prev, data: null, loading: false, error }))
        else
          setState({
            data: buildDatabase(data),
            loading: false,
            error: null,
            categories: distinctSorted(data, 'category'),
            albums: distinctSorted(data, 'album'),
            types: distinctSorted(data, 'type'),
            categoriesByIdol: groupByIdol(data, 'category'),
            albumsByIdol: groupByIdol(data, 'album')
          })
      })
  }, [])

  useEffect(() => {
    fetchPhotocards()
  }, [fetchPhotocards])

  return { ...state, refetch: fetchPhotocards }
}
