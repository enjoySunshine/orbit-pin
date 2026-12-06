/* globals describe, expect, it, spyOn, jasmine, container */

import { Ellipse, SVG, G } from '../../../src/main.js'

const { any, objectContaining } = jasmine

describe('Ellipse.js', () => {
  describe('()', () => {
    it('creates a new object of type Ellipse', () => {
      expect(new Ellipse()).toEqual(any(Ellipse))
    })

    it('sets passed attributes on the element', () => {
      expect(new Ellipse({ id: 'foo' }).id()).toBe('foo')
    })
  })

  describe('size()', () => {
    it('calls rx and ry with passed parameters and returns itself', () => {
      const ellipse = new Ellipse()
      const spyrx = spyOn(ellipse, 'rx').and.callThrough()
      const spyry = spyOn(ellipse, 'ry').and.callThrough()
      expect(ellipse.size(4, 2)).toBe(ellipse)
      expect(spyrx).toHaveBeenCalledWith(objectContaining({ value: 2 }))
      expect(spyry).toHaveBeenCalledWith(objectContaining({ value: 1 }))
    })

    it('changes ry proportionally if null', () => {
      const canvas = SVG().addTo(container)
      const ellipse = canvas.ellipse(100, 100)
      const spyrx = spyOn(ellipse, 'rx').and.callThrough()
      const spyry = spyOn(ellipse, 'ry').and.callThrough()
      expect(ellipse.size(200, null)).toBe(ellipse)
      expect(spyrx).toHaveBeenCalledWith(objectContaining({ value: 100 }))
      expect(spyry).toHaveBeenCalledWith(objectContaining({ value: 100 }))
    })

    it('changes rx proportionally if null', () => {
      const canvas = SVG().addTo(container)
      const ellipse = canvas.ellipse(100, 100)
      const spyrx = spyOn(ellipse, 'rx').and.callThrough()
      const spyry = spyOn(ellipse, 'ry').and.callThrough()
      expect(ellipse.size(null, 200)).toBe(ellipse)
      expect(spyrx).toHaveBeenCalledWith(objectContaining({ value: 100 }))
      expect(spyry).toHaveBeenCalledWith(objectContaining({ value: 100 }))
    })
  })

  describe('Container', () => {
    describe('ellipse()', () => {
      it('creates a ellipse with given size', () => {
        const group = new G()
        const ellipse = group.ellipse(50, 50)
        expect(ellipse.attr('rx')).toBe(25)
        expect(ellipse.attr('ry')).toBe(25)
        expect(ellipse).toEqual(any(Ellipse))
      })

      it('defaults to same radius with one argument', () => {
        const group = new G()
        const ellipse = group.ellipse(50)
        expect(ellipse.attr('rx')).toBe(25)
        expect(ellipse.attr('ry')).toBe(25)
        expect(ellipse).toEqual(any(Ellipse))
      })

      it('defaults to zero radius with no argument', () => {
        const group = new G()
        const ellipse = group.ellipse()
        expect(ellipse.attr('rx')).toBe(0)
        expect(ellipse.attr('ry')).toBe(0)
        expect(ellipse).toEqual(any(Ellipse))
      })
    })
  })

  describe('animation', () => {
    it('interpolates both radii linearly while the center stays put', () => {
      const canvas = SVG().addTo(container)
      const ellipse = canvas.ellipse(40, 20).center(100, 80)

      expect(ellipse.attr('rx')).toBe(20)
      expect(ellipse.attr('ry')).toBe(10)

      ellipse.animate(1000).ease('-').attr({ rx: 80, ry: 20 })

      const timeline = ellipse.timeline()
      const frames = [
        { ms: 0, rx: 20, ry: 10, left: 80, top: 70 },
        { ms: 500, rx: 50, ry: 15, left: 50, top: 65 },
        { ms: 1000, rx: 80, ry: 20, left: 20, top: 60 }
      ]

      for (const frame of frames) {
        timeline.time(frame.ms)
        expect(ellipse.attr('rx')).toBe(frame.rx)
        expect(ellipse.attr('ry')).toBe(frame.ry)
        expect(ellipse.x()).toBe(frame.left)
        expect(ellipse.y()).toBe(frame.top)
        expect(ellipse.attr('cx')).toBe(100)
        expect(ellipse.attr('cy')).toBe(80)
      }
    })
  })
})
