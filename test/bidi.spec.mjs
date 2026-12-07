import assert from 'assert';
import Bidi from '../src/bidi.mjs';
import { parse } from '../src/opentype.mjs';
import { readFileSync } from 'fs';
const loadSync = (url, opt) => parse(readFileSync(url), opt);

describe('bidi.mjs', function() {
    let latinFont;
    let arabicFont;
    let bidiFira;
    let bidiScheherazade;
    let arabicTokenizer;

    beforeEach(function () {
        /**
         * arab
         */
        arabicFont = loadSync('./test/fonts/Scheherazade-Bold.ttf');
        bidiScheherazade = new Bidi();
        bidiScheherazade.registerModifier(
            'glyphIndex', null, token => arabicFont.charToGlyphIndex(token.char)
        );
        const requiredArabicFeatures = [{
            script: 'arab',
            tags: ['init', 'medi', 'fina', 'rlig']
        }];
        bidiScheherazade.applyFeatures(arabicFont, requiredArabicFeatures);
        bidiScheherazade.getTextGlyphs(''); // initialize bidi.
        arabicTokenizer = bidiScheherazade.tokenizer;
        /**
         * latin
         */
        latinFont = loadSync('./test/fonts/FiraSansMedium.woff');
        bidiFira = new Bidi();
        bidiFira.registerModifier(
            'glyphIndex', null, token => latinFont.charToGlyphIndex(token.char)
        );
        const latinFeatures = [{
            script: 'latn',
            tags: ['liga', 'rlig']
        }];
        bidiFira.applyFeatures(latinFont, latinFeatures);
    });
    describe('arabic contexts', function() {
        it('should match arabic words in a given text', function() {
            const tokenizer = bidiScheherazade.tokenizer;
            tokenizer.tokenize('Hello السلام عليكم');
            const ranges = tokenizer.getContextRanges('arabicWord');
            const words = ranges.map(range => tokenizer.rangeToText(range));
            assert.deepEqual(words, ['السلام', 'عليكم']);
        });
        it('should match mixed arabic sentence', function() {
            arabicTokenizer.tokenize('The king said: ائتوني به أستخلصه لنفسي');
            const ranges = arabicTokenizer.getContextRanges('arabicSentence');
            const sentences = ranges.map(range => arabicTokenizer.rangeToText(range))[0];
            assert.equal(sentences, 'ائتوني به أستخلصه لنفسي');
        });
    });
    describe('getBidiText', function() {
        it('should adjust then render layout direction of bidi text', function() {
            const bidiText = bidiScheherazade.getBidiText('Be kind, فما كان الرفق في شيء إلا زانه ، ولا نزع من شيء إلا شانه');
            assert.equal(bidiText, 'Be kind, هناش الإ ءيش نم عزن الو ، هناز الإ ءيش يف قفرلا ناك امف');
        });
    });
    describe('applyFeatures', function () {
        it('should apply arabic presentation forms', function() {
            bidiScheherazade.getTextGlyphs('Hello السلام عليكم');
            const ranges = bidiScheherazade.tokenizer.getContextRanges('arabicWord');
            const PeaceTokens = bidiScheherazade.tokenizer.getRangeTokens(ranges[1]);
            const PeaceForms = PeaceTokens.map(token => {
                if (token.state.init) return 'init';
                if (token.state.medi) return 'medi';
                if (token.state.fina) return 'fina';
                return null;
            });
            assert.deepEqual(PeaceForms, [null, 'init', 'medi', 'medi', 'fina', null].reverse());
        });
        it('should apply arabic required letter ligature', function () {
            let glyphIndexes = bidiScheherazade.getTextGlyphs('لا'); // Arabic word 'لا' : 'no'
            assert.deepEqual(glyphIndexes, [1341, 1330]);
        });
        it('should apply arabic required composition ligature', function () {
            let glyphIndexes = bidiScheherazade.getTextGlyphs('َّ'); // Arabic word 'َّ' : 'Fatha & Shadda'
            assert.deepEqual(glyphIndexes, [1311]);
        });
        it('should apply latin ligature', function () {
            let glyphIndexes = bidiFira.getTextGlyphs('fi'); // fi => ﬁ
            assert.deepEqual(glyphIndexes, [1145]);
        });
    });

    describe('Unicode Variation Sequences (UVSes)', function() {
        it('should be handled correctly', function() {
            const font = loadSync('./test/fonts/TestCMAP14.otf');
            // the string '芦芦󠄀芦󠄁芦󠄂≩≩︀', containing (invisible) variation selectors after some of the characters
            const string = [33446, 33446, 917760, 33446, 917761, 33446, 917762, 8809, 8809, 65024].map(p => String.fromCodePoint(p)).join('');
            assert.deepEqual(font.stringToGlyphIndexes(string), [1, 1, 2, 1, 4, 3]);
        });
    });

    describe('thai scripts', function() {

        let thaiFont;
        let bidiThai;

        beforeEach(()=> {
            thaiFont = loadSync('./test/fonts/NotoSansThai-Medium-Testing-v1.ttf');
            bidiThai = new Bidi();
            bidiThai.registerModifier(
                'glyphIndex', null, token => thaiFont.charToGlyphIndex(token.char)
            );
            const requiredThaiFeatures = [{
                script: 'thai',
                tags: ['liga', 'rlig', 'ccmp']
            }];
            bidiThai.applyFeatures(thaiFont, requiredThaiFeatures);
        });

        describe('thai features', function () {
            it('should apply glyph composition', () => {
                let glyphIndexes = bidiThai.getTextGlyphs('่ํ');
                assert.deepEqual(glyphIndexes, [451]);
            });

            it('should apply glyph ligatures', () => {
                let glyphIndexes = bidiThai.getTextGlyphs('ฤๅ');
                assert.deepEqual(glyphIndexes, [459]);
            });

            it('should apply glyph required ligatures', () => {
                let glyphIndexes = bidiThai.getTextGlyphs('ลล');
                assert.deepEqual(glyphIndexes, [352]);
            });

            it('should decompose SARA AM and compose the tone mark with NIKHAHIT', () => {
                // NO NU + MAI THO + SARA AM: SARA AM (367) decomposes into
                // NIKHAHIT (389) + SARA AA (366); the MAI THO (385) and
                // NIKHAHIT then ligate into nikhahit_maiThothai (453).
                assert.deepEqual(bidiThai.getTextGlyphs('น้ำ'), [341, 453, 366]);
                // MAI TRI -> nikhahit_maiTrithai (455)
                assert.deepEqual(bidiThai.getTextGlyphs('น๊ำ'), [341, 455, 366]);
                // MAI CHATTAWA -> nikhahit_maiChattawathai (449)
                assert.deepEqual(bidiThai.getTextGlyphs('น๋ำ'), [341, 449, 366]);
            });

            it('should leave SARA AM untouched without a preceding tone mark', () => {
                // No tone mark to compose with: the SARA AM composite glyph
                // already matches the decomposed rendering, so it is kept.
                assert.deepEqual(bidiThai.getTextGlyphs('นำ'), [341, 367]);
            });

            it('should not touch a tone mark that has no NIKHAHIT to stack on', () => {
                assert.deepEqual(bidiThai.getTextGlyphs('น้'), [341, 385]);
                // MAI EK + SARA AA is already split, so nothing changes.
                assert.deepEqual(bidiThai.getTextGlyphs('น่า'), [341, 384, 366]);
            });

            it('should place the stacked mark above the circle and keep SARA AA separate', () => {
                // Display-space bounding boxes (y grows downward), measured at
                // font size 1000 (unitsPerEm). The stacked mark is one glyph
                // reaching y = -1017 and SARA AA always starts at x = 636.
                const displayBox = glyphs => {
                    let x = 0;
                    const boxes = glyphs.map(glyph => {
                        const box = glyph.getBoundingBox();
                        const shifted = { x1: box.x1 + x, y1: box.y1, x2: box.x2 + x, y2: box.y2 };
                        x += glyph.advanceWidth;
                        return [
                            Math.round(shifted.x1), Math.round(-shifted.y2),
                            Math.round(shifted.x2), Math.round(-shifted.y1)
                        ];
                    });
                    return { boxes, width: x };
                };

                const water = displayBox(thaiFont.stringToGlyphs('น้ำ'));
                assert.deepEqual(water.boxes[1], [324, -1017, 592, -608]);
                assert.deepEqual(water.boxes[2], [636, -559, 960, 0]);
                assert.equal(water.width, 1038);

                const tri = displayBox(thaiFont.stringToGlyphs('น๊ำ'));
                assert.deepEqual(tri.boxes[1], [292, -1017, 637, -608]);
                assert.deepEqual(tri.boxes[2], [636, -559, 960, 0]);
                assert.equal(tri.width, 1038);

                const chatta = displayBox(thaiFont.stringToGlyphs('น๋ำ'));
                assert.deepEqual(chatta.boxes[1], [344, -1017, 572, -608]);
                assert.deepEqual(chatta.boxes[2], [636, -559, 960, 0]);
                assert.equal(chatta.width, 1038);
            });
        });

        describe('thai contexts', function () {
            it('should match thai words in a given text', () => {
                const tokenizer = bidiThai.tokenizer;
                bidiThai.processText('The king said: เป็นคนใจดีสำหรับทุกคน because ความรักคือทุกสิ่ง');
                const ranges = tokenizer.getContextRanges('thaiWord');
                const words = ranges.map(range => tokenizer.rangeToText(range));
                assert.deepEqual(words, ['เป็นคนใจดีสำหรับทุกคน', 'ความรักคือทุกสิ่ง']);
            });
        });
    });

    describe('noto emoji with ccmp', function () {
        let notoEmojiFont;
        beforeEach(()=> {
            notoEmojiFont = loadSync('./test/fonts/noto-emoji.ttf');
        });
    
        describe('ccmp features', function () {
            
            it('shape emoji with sub_0', () => {
                let options = {
                    kerning: true,
                    language: 'dflt',
                    features: [
                        { script: 'DFLT', tags: ['ccmp'] },
                    ]
                };
                let glyphIndexes = notoEmojiFont.stringToGlyphIndexes('👨‍👩‍👧‍👦👨‍👩‍👧',options);
                assert.deepEqual(glyphIndexes, [1463,1462]);
            });
    
            it('shape emoji with sub_5', () => {
                let options = {
                    kerning: true,
                    language: 'dflt',
                    features: [
                        { script: 'DFLT', tags: ['ccmp'] },
                    ]
                };
                let glyphIndexes = notoEmojiFont.stringToGlyphIndexes('🇺🇺',options);
                assert.deepEqual(glyphIndexes, [1850]);
            });
        });
    });
});
