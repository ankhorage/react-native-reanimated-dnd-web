import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Sortable, SortableDirection, SortableItem } from '../../src/sortableCompat.web';

interface DemoItem {
  id: string;
  label: string;
}
interface DragEventRecord {
  demo: 'horizontal' | 'vertical';
  fromIndex: number;
  itemId: string;
  toIndex: number;
}

declare global {
  interface Window {
    __dragEvents?: DragEventRecord[];
  }
}

function reorder<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) {
    return items;
  }
  next.splice(toIndex, 0, moved);
  return next;
}

function getDemoFromPathname(pathname: string): 'horizontal' | 'vertical' {
  if (pathname.includes('/demos/sortable-horizontal')) {
    return 'horizontal';
  }
  return 'vertical';
}

function pushDragEvent(record: DragEventRecord): void {
  if (typeof window === 'undefined') {
    return;
  }

  const events = window.__dragEvents ?? [];
  events.push(record);
  window.__dragEvents = events;
}

function createDropHandler(
  demo: 'horizontal' | 'vertical',
  items: DemoItem[],
  setItems: React.Dispatch<React.SetStateAction<DemoItem[]>>,
) {
  return (droppedId: string, toIndex: number): void => {
    const fromIndex = items.findIndex((candidate) => candidate.id === droppedId);
    if (fromIndex < 0) {
      return;
    }

    setItems((current) => reorder(current, fromIndex, toIndex));
    pushDragEvent({ demo, itemId: droppedId, fromIndex, toIndex });
  };
}

function DemoRow({
  glyph,
  item,
  style,
}: {
  glyph: string;
  item: DemoItem;
  style: React.ComponentProps<typeof View>['style'];
}): React.JSX.Element {
  return (
    <View style={style} testID={`row-${item.id}`}>
      <Text style={styles.itemLabel} testID={`item-${item.id}`}>
        {item.label}
      </Text>
      <SortableItem.Handle style={styles.handle}>
        <View testID={`handle-${item.id}`}>
          <Text style={styles.handleText}>{glyph}</Text>
        </View>
      </SortableItem.Handle>
    </View>
  );
}

function VerticalDemo(): React.JSX.Element {
  const [items, setItems] = useState<DemoItem[]>([
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Beta' },
    { id: 'c', label: 'Gamma' },
  ]);

  return (
    <View style={styles.page} testID="demo-vertical">
      <Text style={styles.title} testID="demo-title">
        Vertical Sortable Demo
      </Text>
      <View style={styles.listWrap}>
        <Sortable
          data={items}
          direction={SortableDirection.Vertical}
          gap={8}
          itemHeight={60}
          itemKeyExtractor={(item) => item.id}
          renderItem={({ item, id, positions, itemsCount, lowerBound, autoScrollDirection }) => (
            <SortableItem
              autoScrollDirection={autoScrollDirection}
              data={item}
              direction={SortableDirection.Vertical}
              id={id}
              itemHeight={60}
              itemsCount={itemsCount}
              lowerBound={lowerBound}
              positions={positions}
              onDrop={createDropHandler('vertical', items, setItems)}
            >
              <DemoRow glyph="↕" item={item} style={styles.row} />
            </SortableItem>
          )}
        />
      </View>
    </View>
  );
}

function HorizontalDemo(): React.JSX.Element {
  const [items, setItems] = useState<DemoItem[]>([
    { id: 'a', label: 'One' },
    { id: 'b', label: 'Two' },
    { id: 'c', label: 'Three' },
  ]);

  return (
    <View style={styles.page} testID="demo-horizontal">
      <Text style={styles.title} testID="demo-title">
        Horizontal Sortable Demo
      </Text>
      <View style={styles.horizontalWrap}>
        <Sortable
          data={items}
          direction={SortableDirection.Horizontal}
          gap={10}
          itemKeyExtractor={(item) => item.id}
          itemWidth={130}
          renderItem={({
            item,
            id,
            positions,
            itemsCount,
            leftBound,
            autoScrollHorizontalDirection,
          }) => (
            <SortableItem
              autoScrollHorizontalDirection={autoScrollHorizontalDirection}
              data={item}
              direction={SortableDirection.Horizontal}
              id={id}
              itemsCount={itemsCount}
              itemWidth={130}
              leftBound={leftBound}
              positions={positions}
              onDrop={createDropHandler('horizontal', items, setItems)}
            >
              <DemoRow glyph="↔" item={item} style={styles.horizontalRow} />
            </SortableItem>
          )}
        />
      </View>
    </View>
  );
}

export function App(): React.JSX.Element {
  const demo = useMemo(() => getDemoFromPathname(window.location.pathname), []);

  return demo === 'horizontal' ? <HorizontalDemo /> : <VerticalDemo />;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif',
    minHeight: '100%',
    padding: 24,
  },
  title: {
    color: '#e2e8f0',
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 14,
  },
  listWrap: {
    width: 360,
  },
  horizontalWrap: {
    overflow: 'hidden',
    width: 430,
  },
  row: {
    height: 60,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row' as const,
  },
  horizontalRow: {
    height: 70,
    width: 130,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row' as const,
  },
  itemLabel: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 600,
  },
  handle: {
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  handleText: {
    color: '#cbd5e1',
    fontWeight: 700,
  },
});
