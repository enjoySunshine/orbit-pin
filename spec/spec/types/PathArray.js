/* globals describe, expect, it, beforeEach */

import { PathArray, Box, Morphable } from '../../../src/main.js'

describe('PathArray.js', () => {
  let p1, p2, p3

  beforeEach(() => {
    p1 = new PathArray('m10 10 h 80 v 80 h -80 l 300 400 z')
    p2 = new PathArray(
      'm10 80 c 40 10 65 10 95 80 s 150 150 180 80 t 300 300 q 52 10 95 80 z'
    )
    p3 = new PathArray('m80 80 A 45 45, 0, 0, 0, 125 125 L 125 80 z')
  })

  it('parses flat arrays correctly', () => {
    const arr = new PathArray(['M', 0, 0, 'L', 100, 100, 'z'])
    expect(arr.toString()).toBe('M0 0L100 100Z ')
  })

  it('parses nested arrays correctly', () => {
    const arr = new PathArray([['M', 0, 0], ['L', 100, 100], ['z']])
    expect(arr.toString()).toBe('M0 0L100 100Z ')
  })

  // this test is designed to cover a certain line but it doesn't work because of #608
  it('returns the valueOf when PathArray is given', () => {
    const p = new PathArray('m10 10 h 80 v 80 h -80 l 300 400 z')

    expect(new PathArray(p)).toEqual(p)
  })

  describe('move()', () => {
    it('moves all points in a straight path', () => {
      expect(p1.move(100, 200).toString()).toBe(
        'M100 200H180V280H100L400 680Z '
      )
    })

    it('moves all points in a curved path', () => {
      expect(p2.move(100, 200).toString()).toBe(
        'M100 200C140 210 165 210 195 280S345 430 375 360T675 660Q727 670 770 740Z '
      )
    })

    it('moves all points in a arc path', () => {
      expect(p3.move(100, 200).toString()).toBe(
        'M100 200A45 45 0 0 0 145 245L145 200Z '
      )
    })

    it('does nothing if passed number is not a number', () => {
      expect(p3.move()).toEqual(p3)
    })
  })

  describe('size()', () => {
    it('resizes all points in a straight path', () => {
      expect(p1.size(600, 200).toString()).toBe(
        'M10 10H170V43.333333333333336H10L610 210Z '
      )
    })

    it('resizes all points in a curved path', () => {
      expect(p2.size(600, 200).toString()).toBe(
        'M10 80C45.82089552238806 83.70370370370371 68.2089552238806 83.70370370370371 95.07462686567165 109.62962962962963S229.40298507462686 165.1851851851852 256.2686567164179 139.25925925925927T524.9253731343283 250.37037037037038Q571.4925373134329 254.07407407407408 610 280Z '
      )
    })

    it('resizes all points in a arc path', () => {
      const expected = [
        ['M', 80, 80],
        ['A', 600, 200, 0, 0, 0, 680, 280],
        ['L', 680, 80],
        ['Z']
      ]

      const toBeTested = p3.size(600, 200)

      for (let i = toBeTested.length; i--;) {
        expect(toBeTested[i].shift().toUpperCase()).toBe(
          expected[i].shift().toUpperCase()
        )
        for (let j = toBeTested[i].length; j--;) {
          expect(toBeTested[i][j]).toBeCloseTo(expected[i][j])
        }
      }
    })
  })

  describe('bbox()', () => {
    it('calculates the bounding box of the PathArray', () => {
      const box = new PathArray('M0 0 L 10 10').bbox()
      expect(box).toEqual(new Box(0, 0, 10, 10))
    })
  })

  describe('morph()', () => {
    let morpher

    beforeEach(() => {
      morpher = new Morphable()
        .from('M0 0 A20 20 0 0 1 40 0')
        .to('M0 0 A40 10 0 1 0 0 40')
    })

    it('keeps the start path at position 0', () => {
      expect(morpher.at(0).toString()).toBe('M0 0A20 20 0 0 1 40 0 ')
    })

    it('interpolates the radii, rotation and endpoint numerically', () => {
      const arc = morpher.at(0.25)[1]

      expect(arc[1]).toBe(25)
      expect(arc[2]).toBe(17.5)
      expect(arc[3]).toBe(0)
      expect(arc[6]).toBe(30)
      expect(arc[7]).toBe(10)
    })

    it('keeps the arc flags binary and holds the from flags before the halfway point', () => {
      const arc = morpher.at(0.25)[1]

      expect(arc[4]).toBe(0)
      expect(arc[5]).toBe(1)
      expect(Number.isInteger(arc[4])).toBe(true)
      expect(Number.isInteger(arc[5])).toBe(true)
      expect(morpher.at(0.25).toString()).toBe('M0 0A25 17.5 0 0 1 30 10 ')
    })

    it('switches both arc flags to the to values at the halfway point', () => {
      const arc = morpher.at(0.5)[1]

      expect(arc[1]).toBe(30)
      expect(arc[2]).toBe(15)
      expect(arc[3]).toBe(0)
      expect(arc[4]).toBe(1)
      expect(arc[5]).toBe(0)
      expect(arc[6]).toBe(20)
      expect(arc[7]).toBe(20)
      expect(morpher.at(0.5).toString()).toBe('M0 0A30 15 0 1 0 20 20 ')
    })

    it('keeps the to flags after the halfway point', () => {
      const arc = morpher.at(0.75)[1]

      expect(arc[1]).toBe(35)
      expect(arc[2]).toBe(12.5)
      expect(arc[4]).toBe(1)
      expect(arc[5]).toBe(0)
      expect(arc[6]).toBe(10)
      expect(arc[7]).toBe(30)
      expect(morpher.at(0.75).toString()).toBe('M0 0A35 12.5 0 1 0 10 30 ')
    })

    it('reaches the end path at position 1', () => {
      expect(morpher.at(1).toString()).toBe('M0 0A40 10 0 1 0 0 40 ')
    })

    it('still interpolates non-arc segments numerically', () => {
      const m = new Morphable()
        .from('M0 0 L10 10 A5 5 0 0 1 20 20')
        .to('M0 0 L30 30 A15 15 0 1 0 40 40')

      expect(m.at(0.5).toString()).toBe('M0 0L20 20A10 10 0 1 0 30 30 ')
    })
  })
})
