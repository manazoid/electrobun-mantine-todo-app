import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  Link,
} from '@tanstack/react-router';
import { Container, Group, Button, Title, Text, AppShell, NavLink, Badge, Stack, TextInput, Checkbox, ActionIcon, Paper, Skeleton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconTrash, IconPlus, IconGripVertical } from '@tabler/icons-react';
import { VList } from 'virtua';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { trpc } from './trpc';
import { electroview } from './local-rpc';
import { useState, useEffect, useMemo } from 'react';

// --- Sortable Item Component ---
function SortableTodoItem({ todo, toggleMutation, deleteMutation }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    paddingBottom: '8px',
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Paper withBorder p="sm" radius="md">
        <Group justify="space-between">
          <Group gap="md">
            <ActionIcon variant="subtle" color="gray" {...attributes} {...listeners}>
              <IconGripVertical size={16} />
            </ActionIcon>
            <Checkbox
              checked={todo.completed}
              onChange={(e) => toggleMutation.mutate({ id: todo.id, completed: e.currentTarget.checked })}
            />
            <Text td={todo.completed ? 'line-through' : undefined} c={todo.completed ? 'dimmed' : undefined}>
              {todo.content}
            </Text>
          </Group>
          <ActionIcon 
            variant="subtle" 
            color="red" 
            onClick={() => deleteMutation.mutate({ id: todo.id })}
            loading={deleteMutation.isPending}
          >
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      </Paper>
    </div>
  );
}

// --- Skeleton Component ---
function TodoSkeleton() {
  return (
    <Stack gap="sm">
      {[1, 2, 3, 4, 5].map((i) => (
        <Paper key={i} withBorder p="sm" radius="md">
          <Group>
            <Skeleton height={24} width={24} circle />
            <Skeleton height={16} width="60%" radius="xl" />
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}

const rootRoute = createRootRoute({
  component: () => (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 200, breakpoint: 'sm' }}
      padding="md"
    >
      <AppShell.Header p="md" style={{ display: 'flex', alignItems: 'center' }}>
        <Title order={3}>Todo Electrobun</Title>
      </AppShell.Header>
      <AppShell.Navbar p="md">
        <NavLink component={Link} to="/" label="Todos" />
        <NavLink component={Link} to="/settings" label="Settings" />
        <NavLink component={Link} to="/about" label="System Info" />
      </AppShell.Navbar>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: function Index() {
    const [newTodo, setNewTodo] = useState('');
    const utils = trpc.useUtils();
    
    const { data: remoteTodos, isLoading, error } = trpc.getTodos.useQuery();
    console.log('UI: remoteTodos data:', remoteTodos);
    const [localTodos, setLocalTodos] = useState<any[]>([]);

    useEffect(() => {
      if (remoteTodos) {
        setLocalTodos(remoteTodos);
      }
    }, [remoteTodos]);

    const sensors = useSensors(
      useSensor(PointerSensor),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      })
    );

    const addMutation = trpc.addTodo.useMutation({
      onSuccess: () => {
        setNewTodo('');
        utils.getTodos.invalidate();
      },
    });

    const toggleMutation = trpc.toggleTodo.useMutation({
      onSuccess: () => utils.getTodos.invalidate(),
    });

    const deleteMutation = trpc.deleteTodo.useMutation({
      onSuccess: () => utils.getTodos.invalidate(),
    });

    if (isLoading) {
      return (
        <Container size="sm">
          <TodoSkeleton />
        </Container>
      );
    }

    if (error) {
      return (
        <Container size="sm">
          <Paper withBorder p="md" color="red">
            <Text c="red">Error loading todos: {error.message}</Text>
          </Paper>
        </Container>
      );
    }

    const handleAdd = () => {
      if (newTodo.trim()) {
        addMutation.mutate({ content: newTodo });
      }
    };

    function handleDragEnd(event: DragEndEvent) {
      const { active, over } = event;

      if (over && active.id !== over.id) {
        setLocalTodos((items) => {
          const oldIndex = items.findIndex((i) => i.id === active.id);
          const newIndex = items.findIndex((i) => i.id === over.id);
          return arrayMove(items, oldIndex, newIndex);
        });
      }
    }

    return (
      <Container size="sm">
        <Stack gap="xl">
          <Title order={2}>My Tasks</Title>

          <Paper withBorder p="md" radius="md">
            <Group>
              <TextInput
                placeholder="What needs to be done?"
                value={newTodo}
                onChange={(e) => setNewTodo(e.currentTarget.value)}
                style={{ flex: 1 }}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
              <Button 
                onClick={handleAdd} 
                loading={addMutation.isPending}
                leftSection={<IconPlus size={16} />}
              >
                Add
              </Button>
            </Group>
          </Paper>

          <Stack gap="sm" style={{ flex: 1, minHeight: 0 }}>
            {isLoading ? (
              <TodoSkeleton />
            ) : localTodos.length === 0 ? (
              <Text c="dimmed" ta="center">No tasks yet. Add one above!</Text>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={localTodos.map(t => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <VList style={{ height: '500px' }}>
                    {localTodos.map((todo) => (
                      <SortableTodoItem 
                        key={todo.id} 
                        todo={todo} 
                        toggleMutation={toggleMutation}
                        deleteMutation={deleteMutation}
                      />
                    ))}
                  </VList>
                </SortableContext>
              </DndContext>
            )}
          </Stack>
        </Stack>
      </Container>
    );
  },
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: function About() {
    const [localInfo, setLocalInfo] = useState<{ platform: string; arch: string } | null>(null);

    useEffect(() => {
      electroview.rpc.request.getSystemInfo({}).then(setLocalInfo);
    }, []);

    return (
      <Container size="sm">
        <Stack gap="xl">
          <Title order={2}>System Information</Title>
          <Paper withBorder p="md" radius="md">
            <Stack gap="md">
              <Title order={4}>Local Machine (Electrobun RPC)</Title>
              {localInfo ? (
                <Text>
                  Running on: <Badge variant="light">{localInfo.platform}</Badge> architecture <Badge variant="light">{localInfo.arch}</Badge>
                </Text>
              ) : (
                <Stack gap="xs">
                  <Skeleton height={20} width="100%" />
                  <Skeleton height={20} width="80%" />
                </Stack>
              )}
              <Text size="sm" c="dimmed">
                This information is retrieved from the local Bun process running on your machine.
              </Text>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    );
  },
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: function Settings() {
    const [notifTitle, setNotifTitle] = useState('Hello!');
    const [notifBody, setNotifBody] = useState('This is a native notification');

    const handleSendNotification = async () => {
      try {
        const result = await electroview.rpc.request.sendNotification({
          title: notifTitle,
          body: notifBody
        });
        
        if (result.success) {
          notifications.show({
            title: 'Notification Sent',
            message: 'The native notification should appear on your system.',
            color: 'green',
          });
        } else {
          notifications.show({
            title: 'Notification Error',
            message: result.error || 'Failed to send native notification',
            color: 'red',
          });
        }
      } catch (error) {
        notifications.show({
          title: 'RPC Error',
          message: String(error),
          color: 'red',
        });
      }
    };

    return (
      <Container size="sm">
        <Stack gap="xl">
          <Title order={2}>Settings</Title>
          
          <Paper withBorder p="md" radius="md">
            <Stack gap="md">
              <Title order={4}>Native Notifications</Title>
              <TextInput 
                label="Notification Title" 
                value={notifTitle} 
                onChange={(e) => setNotifTitle(e.currentTarget.value)} 
              />
              <TextInput 
                label="Notification Body" 
                value={notifBody} 
                onChange={(e) => setNotifBody(e.currentTarget.value)} 
              />
              <Button onClick={handleSendNotification}>Test Notification</Button>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    );
  },
});

const routeTree = rootRoute.addChildren([indexRoute, settingsRoute, aboutRoute]);

export const router = createRouter({ routeTree });

// Redirect from root to / if needed
router.update({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
