/* globals describe, expect, it, beforeEach, spyOn, jasmine */

import { Circle, G } from '../../../src/main.js'

const { any, objectContaining } = jasmine

describe('Circle.js', () => {
  let circle

  beforeEach(() => {
    circle = new Circle()
  })

  describe('()', () => {
    it('creates a new object of type Circle', () => {
      expect(new Circle()).toEqual(any(Circle))
    })

    it('sets passed attributes on the element', () => {
      expect(new Circle({ id: 'foo' }).id()).toBe('foo')
    })
  })

  describe('radius()', () => {
    it('calls attr with r', () => {
      const spy = spyOn(circle, 'attr').and.callThrough()
      circle.radius(123)
      expect(spy).toHaveBeenCalledWith('r', 123)
    })
  })

  describe('rx()', () => {
    it('calls attr with r', () => {
      const spy = spyOn(circle, 'attr')
      circle.rx(123)
      expect(spy).toHaveBeenCalledWith('r', 123)
    })
  })

  describe('ry()', () => {
    it('calls rx', () => {
      const spy = spyOn(circle, 'rx')
      circle.ry(123)
      expect(spy).toHaveBeenCalledWith(123)
    })
  })

  describe('size()', () => {
    it('calls radius with half of the size', () => {
      const spy = spyOn(circle, 'radius')
      circle.size(100)
      expect(spy).toHaveBeenCalledWith(objectContaining({ value: 50 }))
    })
  })

  describe('Container', () => {
    describe('circle()', () => {
      it('creates a circle with given size', () => {
        const group = new G()
        const circle = group.circle(50)
        expect(circle.attr('r')).toBe(25)
        expect(circle).toEqual(any(Circle))
      })

      it('defaults to zero size', () => {
        const group = new G()
        const circle = group.circle()
        expect(circle.attr('r')).toBe(0)
        expect(circle).toEqual(any(Circle))
      })
    })
  })

  describe('animation', () => {
    it('interpolates the radius together with the center on a linear timeline', () => {
      const canvas = new G()
      const circle = canvas.circle(20).center(40, 0)

      expect(circle.attr('r')).toBe(10)
      expect(circle.attr('cx')).toBe(40)
      expect(circle.attr('cy')).toBe(0)
      expect(circle.x()).toBe(30)
      expect(circle.y()).toBe(-10)

      circle.animate(1000).ease('-').attr({ r: 40, cx: 0, cy: 40 })

      const timeline = circle.timeline()
      const frames = [
        { ms: 0, r: 10, cx: 40, cy: 0, left: 30, top: -10 },
        { ms: 250, r: 17.5, cx: 30, cy: 10, left: 12.5, top: -7.5 },
        { ms: 500, r: 25, cx: 20, cy: 20, left: -5, top: -5 },
        { ms: 750, r: 32.5, cx: 10, cy: 30, left: -22.5, top: -2.5 },
        { ms: 1000, r: 40, cx: 0, cy: 40, left: -40, top: 0 }
      ]

      for (const frame of frames) {
        timeline.time(frame.ms)
        expect(circle.attr('r')).toBe(frame.r)
        expect(circle.attr('cx')).toBe(frame.cx)
        expect(circle.attr('cy')).toBe(frame.cy)
        // the left edge always sits on the arc endpoint minus the radius
        expect(circle.x()).toBe(frame.left)
        expect(circle.y()).toBe(frame.top)
      }
    })

    it('keeps a non-animated reference circle on its numeric values', () => {
      const canvas = new G()
      const reference = canvas.circle(20).center(30, 40)

      expect(reference.attr('r')).toBe(10)
      expect(reference.x()).toBe(20)
      expect(reference.y()).toBe(30)
      expect(reference.width()).toBe(20)
    })
  })
})
