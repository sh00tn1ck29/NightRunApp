import { expect, it } from 'vitest';
import { imageSources } from '../assets/image-sources';
import { responsiveProps } from './responsive-image';

it('provides width candidates and intrinsic dimensions for generated images', () => {
  const [src, image] = Object.entries(imageSources)[0];
  const props = responsiveProps(src, '42vw');
  expect(props.sizes).toBe('42vw');
  expect(props.srcSet).toContain('320w');
  expect(props.width).toBe(image.width);
  expect(props.height).toBe(image.height);
});

it('leaves unknown or missing sources to the native image fallback', () => {
  expect(responsiveProps('/custom.jpg')).toEqual({});
  expect(responsiveProps()).toEqual({});
});
