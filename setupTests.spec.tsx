import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('setupTests', () => {
  it('lets a form submitted through requestSubmit reach its submit handler', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(<form aria-label="Profile" onSubmit={onSubmit} />);

    screen.getByRole<HTMLFormElement>('form', { name: 'Profile' }).requestSubmit();

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps the submitter when a submit button is clicked', async () => {
    const submitters: (HTMLElement | null)[] = [];
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          // Safe: React types nativeEvent as a bare Event, but a submit handler
          // only ever receives the browser's SubmitEvent.
          submitters.push((event.nativeEvent as SubmitEvent).submitter);
        }}
      >
        <button type="submit">Save</button>
      </form>
    );
    const save = screen.getByRole('button', { name: 'Save' });

    await userEvent.click(save);

    expect(submitters).toEqual([save]);
  });

  it('reports no client rects for an empty Range', () => {
    expect(document.createRange().getClientRects()).toHaveLength(0);
  });

  it('reports a zero-width bounding rect for an empty Range', () => {
    expect(document.createRange().getBoundingClientRect().width).toBe(0);
  });
});
