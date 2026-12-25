import type React from 'react';
import { View } from 'react-native';
import type { DroppableProps } from 'react-native-reanimated-dnd';

import { useDroppable } from './useDroppable.web';

export function Droppable<TData = unknown>({
  onDrop,
  dropDisabled,
  onActiveChange,
  dropAlignment,
  dropOffset,
  activeStyle,
  droppableId,
  capacity,
  style,
  children,
}: DroppableProps<TData>): React.JSX.Element {
  const { viewProps, animatedViewRef } = useDroppable({
    onDrop,
    dropDisabled,
    onActiveChange,
    dropAlignment,
    dropOffset,
    activeStyle,
    droppableId,
    capacity,
  });

  return (
    <View
      collapsable={false}
      ref={animatedViewRef as React.Ref<View>}
      style={[style, viewProps.style]}
      onLayout={viewProps.onLayout}
    >
      {children}
    </View>
  );
}
