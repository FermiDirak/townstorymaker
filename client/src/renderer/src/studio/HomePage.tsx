import { Pressable, StyleSheet, View } from 'react-native';
import type { RecentProject } from '../../../bridge/bridge';
import {
  Button, Text, TextVariant, colors, radius, space, useHover,
} from '../design-system';

interface HomePageProps {
  recentProjects: RecentProject[];
  onCreate: () => void;
  onChoose: () => void;
  onOpen: (folder: string) => void;
}

function RecentProjectRow({ project, onPress }: { project: RecentProject; onPress: () => void }) {
  const { isHovered, hoverHandlers } = useHover();
  return (
    <Pressable
      role="button"
      onPress={onPress}
      {...hoverHandlers}
      style={[styles.row, isHovered && styles.hovered]}
    >
      <Text color="strong" numberOfLines={1}>{project.name}</Text>
      <Text variant={TextVariant.Caption} color="subtle" numberOfLines={1} style={styles.location}>
        {project.location}
      </Text>
    </Pressable>
  );
}

export function HomePage({
  recentProjects, onCreate, onChoose, onOpen,
}: HomePageProps) {
  return (
    <View style={styles.page}>
      <View style={styles.content}>
        <Text variant={TextVariant.Display} color="strong">Make an “In this town” video</Text>
        <Text color="muted">Chat with a coding agent like Gemini, ChatGPT or Claude, and it makes the video for you.</Text>
        <View style={styles.actions}>
          <Button label="New project" isPrimary onPress={onCreate} />
          <Button label="Open project" onPress={onChoose} />
        </View>
        {recentProjects.length > 0 && (
          <View style={styles.recent}>
            <Text variant={TextVariant.Caption} color="subtle" style={styles.recentTitle}>Recent</Text>
            {recentProjects.map((project) => (
              <RecentProjectRow
                key={project.folder}
                project={project}
                onPress={() => onOpen(project.folder)}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  content: { width: '100%', maxWidth: 440, gap: space.sm },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  recent: { marginTop: space.xl },
  recentTitle: { marginBottom: space.xs },
  row: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginHorizontal: -space.sm,
    paddingHorizontal: space.sm,
    borderRadius: radius.small,
  },
  hovered: { backgroundColor: colors.hover },
  location: { flexShrink: 1 },
});
