import { expect, test } from 'vitest';
import { render } from './vitest-browser-ember.ts';
import { page } from '@vitest/browser/context'
import Test from '../app/components/test.gts';

test('renders content', async () => {
  render(Test);

  await expect.element(page.getByText('Hello world')).toBeInTheDocument();
});
