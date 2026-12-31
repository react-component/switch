import React from 'react';
import { KeyCode } from '@rc-component/util';
import { fireEvent, render } from '@testing-library/react';
import Switch from '..';

describe('rc-switch', () => {
  function keyDownWithWhich(target, which) {
    return fireEvent.keyDown(target, { keyCode: which });
  }

  function createSwitch(props = {}) {
    return render(
      <Switch
        checkedChildren={<span className="checked" />}
        unCheckedChildren={<span className="unchecked" />}
        {...props}
      />,
    );
  }

  it('works', () => {
    const { getByRole } = createSwitch();
    const switchNode = getByRole('switch');

    expect(switchNode.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(switchNode);
    expect(switchNode.getAttribute('aria-checked')).toBe('true');
  });

  it('should be checked upon right key and unchecked on left key', () => {
    const { getByRole } = createSwitch();
    const switchNode = getByRole('switch');

    expect(switchNode.getAttribute('aria-checked')).toBe('false');
    expect(keyDownWithWhich(switchNode, KeyCode.RIGHT)).toBe(false);
    expect(switchNode.getAttribute('aria-checked')).toBe('true');
    expect(keyDownWithWhich(switchNode, KeyCode.LEFT)).toBe(false);
    expect(switchNode.getAttribute('aria-checked')).toBe('false');
  });

  it('handles arrow keys when the event only provides key', () => {
    const { getByRole } = createSwitch();
    const control = getByRole('switch');

    expect(fireEvent.keyDown(control, { key: 'ArrowRight' })).toBe(false);
    expect(control).toHaveAttribute('aria-checked', 'true');
    expect(fireEvent.keyDown(control, { key: 'ArrowLeft' })).toBe(false);
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('preserves the default action for unhandled keys', () => {
    const onKeyDown = jest.fn();
    const { getByRole } = createSwitch({ onKeyDown });

    expect(fireEvent.keyDown(getByRole('switch'), { key: 'ArrowDown' })).toBe(true);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])('does not emit a change for an arrow that retains %s', (checked) => {
    const onChange = jest.fn();
    const onKeyDown = jest.fn();
    const onClick = jest.fn();
    const { getByRole } = createSwitch({ defaultChecked: checked, onChange, onKeyDown, onClick });
    const switchNode = getByRole('switch');

    expect(keyDownWithWhich(switchNode, checked ? KeyCode.RIGHT : KeyCode.LEFT)).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(switchNode).toHaveAttribute('aria-checked', String(checked));

    keyDownWithWhich(switchNode, checked ? KeyCode.LEFT : KeyCode.RIGHT);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(
      !checked,
      expect.objectContaining({ type: 'keydown' }),
    );
    fireEvent.click(switchNode);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onClick).toHaveBeenCalledWith(checked, expect.objectContaining({ type: 'click' }));
  });

  it('retains controlled change requests while skipping an unchanged checked value', () => {
    const onChange = jest.fn();
    const { getByRole, rerender } = createSwitch({ checked: false, onChange });
    const switchNode = getByRole('switch');

    keyDownWithWhich(switchNode, KeyCode.RIGHT);
    expect(onChange).toHaveBeenCalledWith(true, expect.objectContaining({ type: 'keydown' }));
    expect(switchNode).toHaveAttribute('aria-checked', 'false');
    rerender(<Switch checked onChange={onChange} />);
    onChange.mockClear();
    keyDownWithWhich(switchNode, KeyCode.RIGHT);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should change from an initial checked state of true to false on click', () => {
    const onChange = jest.fn();
    const { getByRole } = createSwitch({ defaultChecked: true, onChange });
    const switchNode = getByRole('switch');

    expect(switchNode.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(switchNode);
    expect(switchNode.getAttribute('aria-checked')).toBe('false');
    expect(onChange.mock.calls.length).toBe(1);
  });

  it('should support onClick', () => {
    const onClick = jest.fn();
    const { getByRole } = createSwitch({ onClick });
    const switchNode = getByRole('switch');

    fireEvent.click(switchNode);
    expect(onClick).toHaveBeenCalledWith(true, expect.objectContaining({ type: 'click' }));
    expect(onClick.mock.calls.length).toBe(1);
    fireEvent.click(switchNode);
    expect(onClick).toHaveBeenCalledWith(false, expect.objectContaining({ type: 'click' }));
    expect(onClick.mock.calls.length).toBe(2);
  });

  it('should not toggle when clicked in a disabled state', () => {
    const onChange = jest.fn();
    const { getByRole } = createSwitch({ disabled: true, checked: true, onChange });
    const switchNode = getByRole('switch');

    expect(switchNode.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(switchNode);
    expect(switchNode.getAttribute('aria-checked')).toBe('true');
    expect(onChange.mock.calls.length).toBe(0);
  });

  it('should support loading icon node', () => {
    const { container } = render(<Switch loadingIcon={<span className="extra">loading</span>} />);
    expect(container.querySelector('.extra').textContent).toBe('loading');
  });

  it('focus()', () => {
    const handleFocus = jest.fn();
    const ref = React.createRef();
    render(<Switch ref={ref} onFocus={handleFocus} />);

    ref.current.focus();
    expect(document.activeElement).toBe(ref.current);
    fireEvent.focus(ref.current);
    expect(handleFocus).toHaveBeenCalled();
  });

  it('blur()', () => {
    const handleBlur = jest.fn();
    const ref = React.createRef();
    render(<Switch ref={ref} onBlur={handleBlur} />);

    ref.current.focus();
    expect(document.activeElement).toBe(ref.current);
    ref.current.blur();
    expect(document.activeElement).not.toBe(ref.current);
    fireEvent.blur(ref.current);
    expect(handleBlur).toHaveBeenCalled();
  });

  describe('autoFocus', () => {
    it('basic', () => {
      const handleFocus = jest.fn();
      const { getByRole } = render(<Switch autoFocus onFocus={handleFocus} />);
      const switchNode = getByRole('switch');

      expect(document.activeElement).toBe(switchNode);
      fireEvent.focus(switchNode);
      expect(handleFocus).toHaveBeenCalled();
    });

    it('not work when disabled', () => {
      const handleFocus = jest.fn();
      render(<Switch autoFocus disabled onFocus={handleFocus} />);
      expect(handleFocus).not.toHaveBeenCalled();
    });
  });

  it('disabled', () => {
    const { getByRole } = createSwitch({ disabled: true });
    const switchNode = getByRole('switch');

    expect(switchNode.getAttribute('aria-checked')).toBe('false');
    keyDownWithWhich(switchNode, KeyCode.RIGHT);
    expect(switchNode.getAttribute('aria-checked')).toBe('false');
  });

  it('onMouseUp', () => {
    const onMouseUp = jest.fn();
    const { getByRole } = createSwitch({ onMouseUp });

    fireEvent.mouseUp(getByRole('switch'));
    expect(onMouseUp).toHaveBeenCalled();
  });

  it('disabled should click not to change', () => {
    const onChange = jest.fn();
    const onClick = jest.fn();
    const { getByRole } = createSwitch({ disabled: true, onChange, onClick, checked: true });

    fireEvent.click(getByRole('switch'));
    expect(onChange).not.toHaveBeenCalled();
  });
  it('support classnames and styles', () => {
    const { container } = createSwitch({
      classNames: { content: 'custom-content' },
      styles: { content: { background: 'red' } },
    });
    const contentElement = container.querySelector('.custom-content');

    expect(contentElement).toBeTruthy();
    expect(contentElement.style.background).toBe('red');
  });
});
