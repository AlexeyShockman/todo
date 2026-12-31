import { Tabs } from 'antd';
import type { ReactNode } from 'react';

type TabItem<Key extends string> = {
    key: Key;
    label: ReactNode;
};

type Props<Key extends string> = {
    items: readonly TabItem<Key>[];
    activeKey: Key;
    onChange: (key: Key) => void;
    children: ReactNode;
};

/** Controlled, keyboard-accessible tabs with only the selected panel mounted. */
export default function TabNavigation<Key extends string>({
    items,
    activeKey,
    onChange,
    children,
}: Props<Key>) {
    return (
        <Tabs
            centered
            destroyOnHidden
            activeKey={activeKey}
            items={items.map(({ key, label }) => ({
                key,
                label,
                children: key === activeKey ? children : null,
            }))}
            onChange={(key) => {
                const item = items.find((tab) => tab.key === key);
                if (item) onChange(item.key);
            }}
        />
    );
}
