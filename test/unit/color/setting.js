import p5 from '../../../src/app.js';

import { vi } from 'vitest';
import { mockP5, mockP5Prototype } from '../../js/mocks';
import creatingReading from '../../../src/color/creating_reading';
import setting from '../../../src/color/setting';
import { States } from '../../../src/core/States';

// NOTE: Require ESM compatible libtess
suite('color/Setting', function () {
  let myp5; // sketch without WEBGL Mode
  let my3D; // sketch with WEBGL mode

  beforeAll(() => {
    creatingReading(mockP5, mockP5Prototype);
    setting(mockP5, mockP5Prototype);
    // mockP5Prototype.states = {
    //   colorMode: 'rgb',
    //   colorMaxes: {
    //     rgb: [255, 255, 255, 255],
    //     hsb: [360, 100, 100, 1],
    //     hsl: [360, 100, 100, 1]
    //   }
    // }
  });

  afterAll(() => {
    delete mockP5Prototype._colorMaxes;
  });

  beforeEach(async function () {
    await new Promise(resolve => {
      new p5(function (p) {
        p.setup = function () {
          p.createCanvas(100, 100, p.WEBGL);
          my3D = p;
          resolve();
        };
      });
    });

    await new Promise(resolve => {
      new p5(function (p) {
        p.setup = function () {
          myp5 = p;
          resolve();
        };
      });
    });
  });

  afterEach(function () {
    myp5.remove();
    my3D.remove();
  });

  suite('p5.prototype.erase', function () {
    beforeEach(() => {
      mockP5Prototype._renderer = {
        erase: vi.fn(),
        states: new States({
          colorMode: 'rgb',
          colorMaxes: {
            rgb: [255, 255, 255, 255],
            hsb: [360, 100, 100, 1],
            hsl: [360, 100, 100, 1],
            clone: function () {
              // Quick incorrect implementation for this test
              return this;
            }
          }
        })
      };
    });

    afterEach(() => {
      vi.resetAllMocks();
    });

    test('should be a function', function () {
      assert.ok(mockP5Prototype.erase);
    });

    test('should call the renderer erase method with default arguments', function () {
      mockP5Prototype.erase();
      expect(mockP5Prototype._renderer.erase).toHaveBeenCalledWith(255, 255);
    });

    // TODO: test in renderer
    test.todo('should set renderer to erasing state');
    test.todo('should cache renderer fill', function () {
      myp5.fill(255, 0, 0);
      const fillStyle = myp5.drawingContext.fillStyle;
      myp5.erase();
      assert.deepEqual(myp5._renderer._cachedFillStyle, fillStyle);
    });

    test.todo('should cache renderer stroke', function () {
      myp5.stroke(255, 0, 0);
      const strokeStyle = myp5.drawingContext.strokeStyle;
      myp5.erase();
      assert.deepEqual(myp5._renderer._cachedStrokeStyle, strokeStyle);
    });

    test.todo('should cache renderer blend', function () {
      myp5.blendMode(myp5.SCREEN);
      myp5.erase();
      assert.deepEqual(myp5._renderer._cachedBlendMode, myp5.SCREEN);
    });

    test.todo('should set fill strength', function () {
      myp5.erase(125);
      assert.equal(
        myp5.color(myp5.drawingContext.fillStyle).array,
        myp5.color(255, 125).array
      );
    });

    test.todo('should set stroke strength', function () {
      myp5.erase(255, 50);
      assert.equal(
        myp5.color(myp5.drawingContext.strokeStyle).array,
        myp5.color(255, 50).array
      );
    });
  });

  suite('p5.RendererGL.prototype.erase', function () {
    test('should set renderer to erasing state', function () {
      my3D.erase();
      assert.isTrue(my3D._renderer._isErasing);
    });

    test.todo('should cache renderer fill', function () {
      my3D.fill(255, 0, 0);
      const curFillColor = my3D._renderer.states.curFillColor;
      my3D.erase();
      assert.deepEqual(my3D._renderer._cachedFillStyle, curFillColor);
    });

    test.todo('should cache renderer stroke', function () {
      my3D.stroke(255, 0, 0);
      const strokeStyle = my3D._renderer.states.curStrokeColor;
      my3D.erase();
      assert.deepEqual(my3D._renderer._cachedStrokeStyle, strokeStyle);
    });

    test('should cache renderer blend', function () {
      my3D.blendMode(my3D.SCREEN);
      my3D.erase();
      assert.deepEqual(my3D._renderer.preEraseBlend, my3D.SCREEN);
    });

    test('should set fill strength', function () {
      my3D.erase(125);
      assert.deepEqual(my3D._renderer.states.curFillColor, [
        1,
        1,
        1,
        125 / 255
      ]);
    });

    test('should set stroke strength', function () {
      my3D.erase(255, 50);
      assert.deepEqual(my3D._renderer.states.curStrokeColor, [
        1,
        1,
        1,
        50 / 255
      ]);
    });

    test('should set default values when no arguments', function () {
      my3D.erase();
      assert.deepEqual(my3D._renderer.states.curFillColor, [1, 1, 1, 1]);
      assert.deepEqual(my3D._renderer.states.curStrokeColor, [1, 1, 1, 1]);
    });
  });

  suite('p5.prototype.noErase', function () {
    test('should be a function', function () {
      assert.ok(mockP5Prototype.noErase);
    });

    test('should turn off renderer erasing state', function () {
      myp5.erase();
      myp5.noErase();
      assert.isFalse(myp5._renderer._isErasing);
    });

    test.todo('should restore cached renderer fill', function () {
      myp5.fill(255, 0, 0);
      const fillStyle = myp5.drawingContext.fillStyle;
      myp5.erase();
      myp5.noErase();
      assert.deepEqual(myp5.drawingContext.fillStyle, fillStyle);
    });

    test.todo('should restore cached renderer stroke', function () {
      myp5.stroke(255, 0, 0);
      const strokeStyle = myp5.drawingContext.strokeStyle;
      myp5.erase();
      myp5.noErase();
      assert.deepEqual(myp5.drawingContext.strokeStyle, strokeStyle);
    });
  });

  suite('p5.RendererGL.prototype.noErase', function () {
    test('should turn off renderer erasing state', function () {
      my3D.erase();
      my3D.noErase();
      assert.isFalse(my3D._renderer._isErasing);
    });

    test.todo('should restore cached renderer fill', function () {
      my3D.fill(255, 0, 0);
      const fillStyle = my3D._renderer.states.curFillColor.slice();
      my3D.erase();
      my3D.noErase();
      assert.deepEqual([1, 0, 0, 1], fillStyle);
    });

    test.todo('should restore cached renderer stroke', function () {
      my3D.stroke(255, 0, 0);
      const strokeStyle = my3D._renderer.states.curStrokeColor.slice();
      my3D.erase();
      my3D.noErase();
      assert.deepEqual([1, 0, 0, 1], strokeStyle);
    });
  });

  suite('p5.Renderer2D.prototype.erase', function () {
    function makeYellowImage(p, w = 20, h = 20) {
      const img = p.createImage(w, h);
      img.loadPixels();
      for (let i = 0; i < img.pixels.length; i += 4) {
        img.pixels[i] = 255;
        img.pixels[i + 1] = 200;
        img.pixels[i + 2] = 0;
        img.pixels[i + 3] = 255;
      }
      img.updatePixels();
      return img;
    }

    test('should keep erasing active after image() during erase()', function () {
      myp5.pixelDensity(1);
      myp5.background(20, 60, 140);
      const img = makeYellowImage(myp5);

      myp5.erase();
      myp5.image(img, 0, 0);
      assert.isTrue(myp5._renderer._isErasing);
      assert.equal(
        myp5.drawingContext.globalCompositeOperation,
        'destination-out'
      );
      myp5.noStroke();
      myp5.circle(50, 50, 40);
      myp5.noErase();

      assert.deepEqual(myp5.get(10, 10), [255, 200, 0, 255]);
      assert.equal(myp5.get(50, 50)[3], 0);
      assert.equal(myp5.blendMode(), myp5.BLEND);
    });

    test('should preserve erase opacity after image() during erase()', function () {
      myp5.pixelDensity(1);
      myp5.background(20, 60, 140);
      const img = makeYellowImage(myp5);

      myp5.erase(128, 255);
      myp5.image(img, 0, 0);
      myp5.noStroke();
      myp5.circle(50, 50, 40);
      myp5.noErase();

      const alpha = myp5.get(50, 50)[3];
      assert.isAbove(alpha, 100);
      assert.isBelow(alpha, 155);
    });

    test('should restore _isErasing and composite mode on push()/pop()', function () {
      myp5.pixelDensity(1);
      myp5.background(20, 60, 140);

      myp5.push();
      myp5.erase();
      assert.isTrue(myp5._renderer._isErasing);
      myp5.pop();

      assert.isFalse(myp5._renderer._isErasing);
      assert.equal(myp5.drawingContext.globalCompositeOperation, 'source-over');
      assert.equal(myp5.blendMode(), myp5.BLEND);

      myp5.erase();
      myp5.fill(0, 200, 120);
      myp5.noStroke();
      myp5.circle(50, 50, 40);
      myp5.noErase();

      assert.equal(myp5.get(50, 50)[3], 0);
    });

    test('should restore active erase state after push(); noErase(); pop()', function () {
      myp5.pixelDensity(1);
      myp5.background(20, 60, 140);

      myp5.erase();
      myp5.push();
      myp5.noErase();
      assert.isFalse(myp5._renderer._isErasing);
      myp5.pop();

      assert.isTrue(myp5._renderer._isErasing);
      assert.equal(
        myp5.drawingContext.globalCompositeOperation,
        'destination-out'
      );
      myp5.noStroke();
      myp5.circle(50, 50, 40);
      myp5.noErase();

      assert.equal(myp5.get(50, 50)[3], 0);
    });

    test('should preserve pre-erase blendMode across nested push()/pop()', function () {
      myp5.push();
      myp5.blendMode(myp5.SCREEN);
      myp5.push();
      myp5.erase();
      assert.isTrue(myp5._renderer._isErasing);
      assert.equal(myp5.blendMode(), myp5.SCREEN);
      myp5.pop();

      assert.isFalse(myp5._renderer._isErasing);
      assert.equal(myp5.blendMode(), myp5.SCREEN);
      assert.equal(myp5.drawingContext.globalCompositeOperation, myp5.SCREEN);
      myp5.pop();

      assert.equal(myp5.blendMode(), myp5.BLEND);
      assert.equal(myp5.drawingContext.globalCompositeOperation, 'source-over');
    });

    test('should keep erasing active after background() during erase()', function () {
      myp5.pixelDensity(1);
      myp5.erase();
      myp5.background(20, 60, 140);
      myp5.noStroke();
      myp5.circle(50, 50, 40);
      myp5.noErase();

      assert.deepEqual(myp5.get(10, 10), [20, 60, 140, 255]);
      assert.equal(myp5.get(50, 50)[3], 0);
    });
  });

  suite('p5.prototype.colorMode', function () {
    test('should be a function', function () {
      assert.ok(mockP5Prototype.colorMode);
    });

    test('should set mode to RGB', function () {
      mockP5Prototype.colorMode('rgb');
      assert.equal(mockP5Prototype._renderer.states.colorMode, 'rgb');
    });

    test('should correctly set color RGB maxes', function () {
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['rgb'],
        [255, 255, 255, 255]
      );
      mockP5Prototype.colorMode('rgb', 1, 1, 1);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['rgb'],
        [1, 1, 1, 255]
      );
      mockP5Prototype.colorMode('rgb', 1);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['rgb'],
        [1, 1, 1, 1]
      );
      mockP5Prototype.colorMode('rgb', 255, 255, 255, 1);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['rgb'],
        [255, 255, 255, 1]
      );
      mockP5Prototype.colorMode('rgb', 255);
    });

    test('should set mode to HSL', function () {
      mockP5Prototype.colorMode('hsl');
      assert.equal(mockP5Prototype._renderer.states.colorMode, 'hsl');
    });

    test('should correctly set color HSL maxes', function () {
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsl'],
        [360, 100, 100, 1]
      );
      mockP5Prototype.colorMode('hsl', 255, 255, 255);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsl'],
        [255, 255, 255, 1]
      );
      mockP5Prototype.colorMode('hsl', 360);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsl'],
        [360, 360, 360, 360]
      );
      mockP5Prototype.colorMode('hsl', 360, 100, 100, 1);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsl'],
        [360, 100, 100, 1]
      );
    });

    test('should set mode to HSB', function () {
      mockP5Prototype.colorMode('hsb');
      assert.equal(mockP5Prototype._renderer.states.colorMode, 'hsb');
    });

    test('should correctly set color HSB maxes', function () {
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsb'],
        [360, 100, 100, 1]
      );
      mockP5Prototype.colorMode('hsb', 255, 255, 255);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsb'],
        [255, 255, 255, 1]
      );
      mockP5Prototype.colorMode('hsb', 360);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsb'],
        [360, 360, 360, 360]
      );
      mockP5Prototype.colorMode('hsb', 360, 100, 100, 1);
      assert.deepEqual(
        mockP5Prototype._renderer.states.colorMaxes['hsb'],
        [360, 100, 100, 1]
      );
    });
  });

  suite('p5.Color components', function () {
    test('setRed() correctly sets red component', function () {
      mockP5Prototype.colorMode('rgb', 255);
      const c = mockP5Prototype.color(0, 162, 205, 255);
      c.setRed(100);
      assert.equal(mockP5Prototype.red(c), 100);
      assert.equal(mockP5Prototype.green(c), 162);
      assert.equal(mockP5Prototype.blue(c), 205);
      assert.equal(mockP5Prototype.alpha(c), 255);
    });

    test('setGreen() correctly sets green component', function () {
      mockP5Prototype.colorMode('rgb', 255);
      const c = mockP5Prototype.color(0, 162, 205, 255);
      c.setGreen(100);
      assert.equal(mockP5Prototype.red(c), 0);
      assert.equal(mockP5Prototype.green(c), 100);
      assert.equal(mockP5Prototype.blue(c), 205);
      assert.equal(mockP5Prototype.alpha(c), 255);
    });

    test('setBlue() correctly sets blue component', function () {
      mockP5Prototype.colorMode('rgb', 255);
      const c = mockP5Prototype.color(0, 162, 205, 255);
      c.setBlue(100);
      assert.equal(mockP5Prototype.red(c), 0);
      assert.equal(mockP5Prototype.green(c), 162);
      assert.equal(mockP5Prototype.blue(c), 100);
      assert.equal(mockP5Prototype.alpha(c), 255);
    });

    test('setAlpha correctly sets alpha component', function () {
      mockP5Prototype.colorMode('rgb', 255);
      const c = mockP5Prototype.color(0, 162, 205, 255);
      c.setAlpha(100);
      assert.equal(mockP5Prototype.red(c), 0);
      assert.equal(mockP5Prototype.green(c), 162);
      assert.equal(mockP5Prototype.blue(c), 205);
      assert.equal(mockP5Prototype.alpha(c), 100);
    });

    test('changing the red/green/blue/alpha components should clear the cached HSL/HSB values', function () {
      mockP5Prototype.colorMode('rgb', 255);
      const c = mockP5Prototype.color(0, 162, 205, 255);

      // create HSL/HSB values
      mockP5Prototype.lightness(c);
      mockP5Prototype.brightness(c);
      c.setRed(100 / 255);
      assert(!c.hsba);
      assert(!c.hsla);

      mockP5Prototype.lightness(c);
      mockP5Prototype.brightness(c);
      c.setGreen(100 / 255);
      assert(!c.hsba);
      assert(!c.hsla);

      mockP5Prototype.lightness(c);
      mockP5Prototype.brightness(c);
      c.setBlue(100 / 255);
      assert(!c.hsba);
      assert(!c.hsla);

      mockP5Prototype.lightness(c);
      mockP5Prototype.brightness(c);
      c.setAlpha(100 / 255);
      assert(!c.hsba);
      assert(!c.hsla);
    });
  });
});
