import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Draggable, Droppable, DropProvider } from '../../src/sortableCompat.web';

type DraggableDemo = 'basic' | 'dropzones';

type EventRecord =
  | { demo: DraggableDemo; draggableId: string; droppableId: string; type: 'drop' }
  | { demo: DraggableDemo; draggableId: string; state: string; type: 'state' }
  | { demo: DraggableDemo; draggableId: string; tx: number; ty: number; type: 'dragging' }
  | { demo: DraggableDemo; draggableId: string; type: 'drag-end' }
  | { demo: DraggableDemo; draggableId: string; type: 'drag-start' }
  | { demo: DraggableDemo; droppableId: string; isActive: boolean; type: 'active' };

type DroppedItemsSnapshot = Record<string, { data: unknown; droppableId: string }>;

declare global {
  interface Window {
    __draggableEvents?: EventRecord[];
    __droppedItemsSnapshots?: DroppedItemsSnapshot[];
  }
}

function getDemoFromPathname(pathname: string): DraggableDemo {
  if (pathname.includes('/demos/draggable-dropzones')) {
    return 'dropzones';
  }

  return 'basic';
}

function pushEvent(record: EventRecord): void {
  if (typeof window === 'undefined') {
    return;
  }

  const events = window.__draggableEvents ?? [];
  events.push(record);
  window.__draggableEvents = events;
}

function pushDroppedItemsSnapshot(snapshot: DroppedItemsSnapshot): void {
  if (typeof window === 'undefined') {
    return;
  }

  const snapshots = window.__droppedItemsSnapshots ?? [];
  snapshots.push(snapshot);
  window.__droppedItemsSnapshots = snapshots;
}

function BasicDemo(): React.JSX.Element {
  const boundsRef = useRef<View>(null!);

  return (
    <DropProvider>
      <View style={styles.page} testID="demo-draggable-basic">
        <Text style={styles.title}>Draggable Basic Harness</Text>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Reset On Miss</Text>
          <Draggable
            data={{ id: 'free-item', label: 'Free' }}
            draggableId="free-item"
            onDragEnd={() =>
              pushEvent({ type: 'drag-end', demo: 'basic', draggableId: 'free-item' })
            }
            onDragStart={() =>
              pushEvent({ type: 'drag-start', demo: 'basic', draggableId: 'free-item' })
            }
            onStateChange={(state) =>
              pushEvent({ type: 'state', demo: 'basic', draggableId: 'free-item', state })
            }
          >
            <View style={styles.card} testID="free-draggable">
              <Text style={styles.cardLabel}>Free Drag</Text>
            </View>
          </Draggable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Axis And Bounds</Text>
          <View ref={boundsRef} style={styles.boundsBox} testID="bounds-box">
            <Draggable
              data={{ id: 'axis-item', label: 'Axis' }}
              dragAxis="x"
              dragBoundsRef={boundsRef}
              draggableId="axis-item"
              onDragging={(payload) =>
                pushEvent({
                  type: 'dragging',
                  demo: 'basic',
                  draggableId: 'axis-item',
                  tx: payload.tx,
                  ty: payload.ty,
                })
              }
            >
              <View style={styles.axisCard} testID="axis-draggable">
                <Text style={styles.cardLabel}>Axis Locked</Text>
              </View>
            </Draggable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Disabled Drag</Text>
          <Draggable
            dragDisabled
            data={{ id: 'disabled-item', label: 'Disabled' }}
            draggableId="disabled-item"
            onDragStart={() =>
              pushEvent({ type: 'drag-start', demo: 'basic', draggableId: 'disabled-item' })
            }
          >
            <View style={[styles.card, styles.disabledCard]} testID="disabled-draggable">
              <Text style={styles.cardLabel}>Disabled</Text>
            </View>
          </Draggable>
        </View>
      </View>
    </DropProvider>
  );
}

function DropzonesDemo(): React.JSX.Element {
  const [zoneAActive, setZoneAActive] = useState(false);
  const [zoneDisabledActive, setZoneDisabledActive] = useState(false);

  return (
    <DropProvider onDroppedItemsUpdate={(droppedItems) => pushDroppedItemsSnapshot(droppedItems)}>
      <View style={styles.page} testID="demo-draggable-dropzones">
        <Text style={styles.title}>Draggable Dropzones Harness</Text>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Overlapping Eligible Dropzones</Text>
          <View style={styles.dropArena}>
            <Droppable
              activeStyle={styles.activeZone}
              capacity={2}
              droppableId="zone-a"
              style={[styles.dropZone, styles.dropZoneA]}
              onActiveChange={(isActive) => {
                setZoneAActive(isActive);
                pushEvent({ type: 'active', demo: 'dropzones', droppableId: 'zone-a', isActive });
              }}
              onDrop={() =>
                pushEvent({
                  type: 'drop',
                  demo: 'dropzones',
                  draggableId: 'handle-item',
                  droppableId: 'zone-a',
                })
              }
            >
              <View style={styles.dropZoneContent} testID="droppable-zone-a">
                <Text style={styles.zoneLabel}>Zone A</Text>
                <Text style={styles.zoneMeta} testID="zone-a-active">
                  {String(zoneAActive)}
                </Text>
              </View>
            </Droppable>

            <Droppable
              capacity={2}
              droppableId="zone-b"
              style={[styles.dropZone, styles.dropZoneB]}
              onDrop={() =>
                pushEvent({
                  type: 'drop',
                  demo: 'dropzones',
                  draggableId: 'handle-item',
                  droppableId: 'zone-b',
                })
              }
            >
              <View style={styles.dropZoneContent} testID="droppable-zone-b">
                <Text style={styles.zoneLabel}>Zone B</Text>
              </View>
            </Droppable>

            <Droppable
              dropDisabled
              droppableId="zone-disabled"
              style={[styles.dropZone, styles.disabledZone]}
              onActiveChange={(isActive) => {
                setZoneDisabledActive(isActive);
                pushEvent({
                  type: 'active',
                  demo: 'dropzones',
                  droppableId: 'zone-disabled',
                  isActive,
                });
              }}
              onDrop={() =>
                pushEvent({
                  type: 'drop',
                  demo: 'dropzones',
                  draggableId: 'disabled-check',
                  droppableId: 'zone-disabled',
                })
              }
            >
              <View style={styles.dropZoneContent} testID="droppable-zone-disabled">
                <Text style={styles.zoneLabel}>Disabled Zone</Text>
                <Text style={styles.zoneMeta} testID="zone-disabled-active">
                  {String(zoneDisabledActive)}
                </Text>
              </View>
            </Droppable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Handle Only</Text>
          <Draggable
            data={{ id: 'handle-item', label: 'Handle Item' }}
            draggableId="handle-item"
            onDragEnd={() =>
              pushEvent({ type: 'drag-end', demo: 'dropzones', draggableId: 'handle-item' })
            }
            onDragStart={() =>
              pushEvent({ type: 'drag-start', demo: 'dropzones', draggableId: 'handle-item' })
            }
            onStateChange={(state) =>
              pushEvent({ type: 'state', demo: 'dropzones', draggableId: 'handle-item', state })
            }
          >
            <View style={styles.handleCard} testID="handle-draggable">
              <View style={styles.handleCardBody} testID="handle-draggable-body">
                <Text style={styles.cardLabel}>Body</Text>
              </View>
              <Draggable.Handle style={styles.handlePill}>
                <View testID="handle-draggable-handle">
                  <Text style={styles.handleText}>Grab</Text>
                </View>
              </Draggable.Handle>
            </View>
          </Draggable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Disabled Drop Target Check</Text>
          <Draggable
            data={{ id: 'disabled-check', label: 'Disabled Target Check' }}
            draggableId="disabled-check"
          >
            <View style={styles.card} testID="disabled-target-draggable">
              <Text style={styles.cardLabel}>Disabled Target Check</Text>
            </View>
          </Draggable>
        </View>
      </View>
    </DropProvider>
  );
}

export function App(): React.JSX.Element {
  const demo = useMemo(() => getDemoFromPathname(window.location.pathname), []);

  return demo === 'dropzones' ? <DropzonesDemo /> : <BasicDemo />;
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
    marginBottom: 16,
  },
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 10,
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    borderRadius: 14,
    borderWidth: 1,
    height: 68,
    justifyContent: 'center',
    width: 160,
  },
  axisCard: {
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    borderRadius: 12,
    borderWidth: 1,
    height: 58,
    justifyContent: 'center',
    width: 120,
  },
  disabledCard: {
    opacity: 0.5,
  },
  boundsBox: {
    backgroundColor: '#111827',
    borderColor: '#475569',
    borderRadius: 16,
    borderWidth: 1,
    height: 110,
    justifyContent: 'center',
    padding: 12,
    width: 320,
  },
  cardLabel: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 700,
  },
  dropArena: {
    position: 'relative' as const,
    width: 420,
    height: 300,
  },
  dropZone: {
    position: 'absolute' as const,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#475569',
    backgroundColor: '#132238',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropZoneContent: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  dropZoneA: {
    height: 150,
    left: 24,
    top: 16,
    width: 220,
  },
  dropZoneB: {
    backgroundColor: '#1f2937',
    height: 150,
    left: 52,
    top: 34,
    width: 220,
  },
  disabledZone: {
    backgroundColor: '#1f2937',
    height: 98,
    left: 220,
    top: 190,
    width: 170,
  },
  activeZone: {
    backgroundColor: '#14532d',
    borderColor: '#22c55e',
  },
  zoneLabel: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: 700,
  },
  zoneMeta: {
    color: '#93c5fd',
    fontSize: 12,
    marginTop: 6,
  },
  handleCard: {
    width: 176,
    height: 80,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row' as const,
  },
  handleCardBody: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  handlePill: {
    backgroundColor: '#0f766e',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  handleText: {
    color: '#ecfeff',
    fontSize: 12,
    fontWeight: 700,
  },
});
