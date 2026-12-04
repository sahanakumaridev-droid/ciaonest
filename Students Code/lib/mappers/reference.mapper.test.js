import { describe, it, expect } from 'vitest';
import {
  mapHomeUniversityCard,
  mapHomeAreaCard,
  pickFeaturedCity,
} from './reference.mapper.js';

describe('reference.mapper', () => {
  it('maps university card with property count and link', () => {
    const card = mapHomeUniversityCard({
      id: 3,
      name: 'Lahore University of Management Sciences',
      shortName: 'LUMS',
      slug: 'lums',
      logoUrl: '/uploads/universities/logos/lums.png',
      thumbnailUrl: '/uploads/universities/thumbnails/lums.jpg',
      accentColor: '#1B3A5C',
      propertyCount: 12,
      areas: [{ name: 'DHA' }, { name: 'Gulberg' }],
    });
    expect(card?.name).toBe('LUMS');
    expect(card?.properties).toBe(12);
    expect(card?.href).toBe('/properties?universityId=3');
    expect(card?.areas).toContain('DHA');
    expect(card?.image).toContain('/uploads/universities/thumbnails/lums.jpg');
  });

  it('falls back to local campus image when thumbnail is missing', () => {
    const card = mapHomeUniversityCard({
      id: 1,
      name: 'National University of Sciences and Technology',
      shortName: 'NUST',
      slug: 'nust',
      logoUrl: null,
      thumbnailUrl: null,
      accentColor: '#1B3A5C',
      propertyCount: 2,
      areas: [],
    });
    expect(card?.image).toBe('/universities/nust.png');
    expect(card?.logo).toBe('/universities/nust.png');
  });

  it('keeps Next public campus paths relative (not API origin)', () => {
    const card = mapHomeUniversityCard({
      id: 6,
      name: 'University of the Punjab',
      shortName: 'PU',
      slug: 'pu',
      logoUrl: '/universities/pu.png',
      thumbnailUrl: '/universities/pu.png',
      accentColor: '#1B3A5C',
      propertyCount: 4,
      areas: [],
    });
    expect(card?.image).toBe('/universities/pu.png');
    expect(card?.logo).toBe('/universities/pu.png');
  });

  it('maps area card with search link', () => {
    const card = mapHomeAreaCard(
      {
        id: 7,
        name: 'Gulberg',
        slug: 'gulberg',
        thumbnailUrl: null,
        universities: [{ name: 'UCP', shortName: 'UCP' }],
      },
      'Lahore',
    );
    expect(card?.href).toContain('area=Gulberg');
    expect(card?.href).toContain('city=Lahore');
    expect(card?.image).toBe('/cities/lahore.png');
  });

  it('prefers area thumbnail over city image', () => {
    const card = mapHomeAreaCard(
      {
        id: 7,
        name: 'Gulberg',
        slug: 'gulberg',
        thumbnailUrl: '/uploads/reference/areas/gulberg.jpg',
        city: { slug: 'lahore', thumbnailUrl: '/uploads/reference/cities/lahore.jpg' },
        universities: [],
      },
      { name: 'Lahore', slug: 'lahore', thumbnailUrl: '/uploads/reference/cities/lahore.jpg' },
    );
    expect(card?.image).toContain('/uploads/reference/areas/gulberg.jpg');
  });

  it('falls back to city thumbnail when area has no image', () => {
    const card = mapHomeAreaCard(
      {
        id: 7,
        name: 'Gulberg',
        slug: 'gulberg',
        thumbnailUrl: null,
        universities: [],
      },
      {
        name: 'Lahore',
        slug: 'lahore',
        thumbnailUrl: '/uploads/reference/cities/lahore.jpg',
      },
    );
    expect(card?.image).toContain('/uploads/reference/cities/lahore.jpg');
  });

  it('pickFeaturedCity prefers Lahore slug', () => {
    const city = pickFeaturedCity([
      { id: 1, name: 'Islamabad', slug: 'islamabad', sortOrder: 0 },
      { id: 2, name: 'Lahore', slug: 'lahore', sortOrder: 1 },
    ]);
    expect(city?.slug).toBe('lahore');
  });
});
