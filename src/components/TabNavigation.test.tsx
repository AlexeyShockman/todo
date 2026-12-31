import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useState } from 'react';
import TabNavigation from './TabNavigation';

const items = [
    { key: 'first', label: 'First' },
    { key: 'second', label: 'Second' },
] as const;

type Key = (typeof items)[number]['key'];

test('uses stable keys and removes the previous tab content when switching', () => {
    const cleanup = jest.fn();

    function Panel({ name }: { name: Key }) {
        useEffect(() => () => cleanup(name), [name]);
        return <canvas aria-label={name} />;
    }

    function TestGallery() {
        const [key, setKey] = useState<Key>('first');
        return (
            <TabNavigation<Key> items={items} activeKey={key} onChange={setKey}>
                <Panel name={key} />
            </TabNavigation>
        );
    }

    const { container } = render(<TestGallery />);
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelectorAll('canvas')).toHaveLength(1);
    expect(screen.getByLabelText('first')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));

    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByLabelText('second')).toBeInTheDocument();
    expect(screen.queryByLabelText('first')).not.toBeInTheDocument();
    expect(container.querySelectorAll('canvas')).toHaveLength(1);
    expect(cleanup).toHaveBeenCalledWith('first');
});
