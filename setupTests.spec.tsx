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

  it('measures a Range without throwing', () => {
    const range = document.createRange();

    expect(range.getClientRects()).toHaveLength(0);
    expect(range.getBoundingClientRect().width).toBe(0);
  });
});
