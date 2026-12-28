import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SUPPORT_EMAIL, SUPPORT_LINK, WEBSITE_URL } from '../../../bridge/support';
import {
  IconButton, IconName, Modal, Text, TextVariant, colors, radius, space,
} from '../design-system';
import { CopyButton } from './CopyButton';
import { Link } from './Link';

/** The (?) at the end of the header. It tells people how to reach us. */
export function HelpButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton icon={IconName.Help} label="Help" isActive={isOpen} onPress={() => setIsOpen(true)} />
      {isOpen && (
        <Modal title="Need a hand?" onClose={() => setIsOpen(false)}>
          <Text variant={TextVariant.Reading}>
            Something wrong with your video? Try telling your agent first. It can fix most things.
          </Text>
          <Text variant={TextVariant.Reading}>
            {'You’ll find guides and answers on our website, '}
            <Link label="townstorymaker.com" url={WEBSITE_URL} />
            .
          </Text>
          <Text variant={TextVariant.Reading}>
            Still stuck, or found a bug? Email us. Tell us what happened and whether you’re on a Mac or Windows. A screenshot helps a lot.
          </Text>
          <View style={styles.email}>
            <Link label={SUPPORT_EMAIL} url={SUPPORT_LINK} />
            <CopyButton text={SUPPORT_EMAIL} />
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  email: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: space.md,
    paddingLeft: space.lg,
    borderRadius: radius.medium,
    backgroundColor: colors.card,
  },
});
