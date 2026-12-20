import { act, render, type RenderResult, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useEmblaCarousel from 'embla-carousel-react';

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './carousel';

// Embla measures slides with layout APIs that happy-dom does not implement, so
// the engine is replaced and its events are replayed by hand.
vi.mock('embla-carousel-react', () => ({ default: vi.fn() }));

type EmblaListener = (api: unknown) => void;

interface FakeEmbla {
  api: unknown;
  reInitWith: (nextSlideCount: number) => void;
  listenerCount: () => number;
}

const createFakeEmbla = (slideCount: number): FakeEmbla => {
  const listeners = new Map<string, Set<EmblaListener>>();
  const state = { index: 0, slideCount };

  const emit = (event: string) => listeners.get(event)?.forEach((listener) => listener(api));
  const select = (index: number) => {
    state.index = index;
    emit('select');
  };

  const api = {
    canScrollPrev: () => state.index > 0,
    canScrollNext: () => state.index < state.slideCount - 1,
    scrollPrev: () => select(state.index - 1),
    scrollNext: () => select(state.index + 1),
    on: (event: string, listener: EmblaListener) => {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(listener));
      return api;
    },
    off: (event: string, listener: EmblaListener) => {
      listeners.get(event)?.delete(listener);
      return api;
    },
  };

  return {
    api,
    reInitWith: (nextSlideCount: number) => {
      state.slideCount = nextSlideCount;
      emit('reInit');
    },
    listenerCount: () => [...listeners.values()].reduce((total, { size }) => total + size, 0),
  };
};

const mockEmblaApi = (api: unknown): void => {
  // Safe: the component touches only the members the fake implements, and the
  // real API has dozens more that would be dead weight here.
  vi.mocked(useEmblaCarousel).mockReturnValue([vi.fn(), api] as unknown as ReturnType<typeof useEmblaCarousel>);
};

const renderCarousel = (setApi?: (api: unknown) => void): RenderResult =>
  render(
    <Carousel setApi={setApi}>
      <CarouselContent>
        <CarouselItem>One</CarouselItem>
        <CarouselItem>Two</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );

const previousButton = (): HTMLElement => screen.getByRole('button', { name: 'Previous slide' });
const nextButton = (): HTMLElement => screen.getByRole('button', { name: 'Next slide' });

describe('Carousel', () => {
  it('disables both controls until the engine is ready', () => {
    mockEmblaApi(undefined);

    renderCarousel();

    expect(previousButton()).toBeDisabled();
    expect(nextButton()).toBeDisabled();
  });

  it('enables only the next control on the first of several slides', () => {
    mockEmblaApi(createFakeEmbla(2).api);

    renderCarousel();

    expect(previousButton()).toBeDisabled();
    expect(nextButton()).toBeEnabled();
  });

  it('updates the controls when another slide is selected', async () => {
    mockEmblaApi(createFakeEmbla(2).api);
    renderCarousel();

    await userEvent.click(nextButton());

    expect(previousButton()).toBeEnabled();
    expect(nextButton()).toBeDisabled();
  });

  it('updates the controls when the engine reinitialises with fewer slides', () => {
    const embla = createFakeEmbla(2);
    mockEmblaApi(embla.api);
    renderCarousel();

    act(() => embla.reInitWith(1));

    expect(nextButton()).toBeDisabled();
  });

  it('hands the engine to setApi', () => {
    const { api } = createFakeEmbla(2);
    const setApi = vi.fn();
    mockEmblaApi(api);

    renderCarousel(setApi);

    expect(setApi).toHaveBeenCalledWith(api);
  });

  it('removes every engine listener on unmount', () => {
    const embla = createFakeEmbla(2);
    mockEmblaApi(embla.api);
    const { unmount } = renderCarousel();
    expect(embla.listenerCount()).toBeGreaterThan(0);

    unmount();

    expect(embla.listenerCount()).toBe(0);
  });
});
