import { page } from '@vitest/browser/context';
import { debug, getElementLocatorSelectors } from '@vitest/browser/utils';
import { beforeEach } from 'vitest';
import { renderComponent } from '@ember/renderer';

import type { Locator, LocatorSelectors } from '@vitest/browser/context';
import type { PrettyDOMOptions } from '@vitest/browser/utils';

page.extend({
  render,
  [Symbol.for('vitest:component-cleanup')]: cleanup,
});

export interface RenderResult extends LocatorSelectors {
  container: HTMLElement;
  baseElement: HTMLElement;
  locator: Locator;
  debug: (
    el?: HTMLElement | HTMLElement[] | Locator | Locator[],
    maxLength?: number,
    options?: PrettyDOMOptions
  ) => void;
  unmount: () => Promise<void>;
  asFragment: () => DocumentFragment;
}

export interface ComponentRenderOptions {
  container?: HTMLElement;
  baseElement?: HTMLElement;
}

export interface RenderOptions extends ComponentRenderOptions {}

beforeEach(() => {
  cleanup();
});

type RenderedComponent = ReturnType<typeof renderComponent>;

const renderedComponents = new Set<RenderedComponent>();

export async function render(
  component: object,
  { container, baseElement }: ComponentRenderOptions = {}
): RenderResult {
  if (!baseElement) {
    baseElement = document.body;
  }

  if (!container) {
    container = baseElement.appendChild(document.createElement('div'));
  }

  const renderedComponent = renderComponent(component, {
    into: container,
  });

  renderedComponents.add(renderedComponent);

  return {
    container,
    baseElement,
    locator: page.elementLocator(container),
    debug: (el, maxLength, options) => debug(el, maxLength, options),
    unmount: () => renderedComponent.destroy(),
    ...getElementLocatorSelectors(baseElement),
  };
}

export function cleanup(): void {
  renderedComponents.forEach((component) => {
    component.unmount();
    renderedComponents.delete(component);
  });
}
