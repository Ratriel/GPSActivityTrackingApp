import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPORT_META } from '../../constants/sports';
import { colors } from '../../theme/colors';
import { SPORT_TYPES, type SportType } from '../../types/activity';

interface SportSelectorProps {
    selected: SportType;
    onSelect: (sport: SportType) => void;
    disabled?: boolean;
}

export function SportSelector({ selected, onSelect, disabled = false }: SportSelectorProps) {
    return (
        <View style={[styles.row, disabled && styles.disabled]}>
            {SPORT_TYPES.map((sport) => {
                const isSelected = sport === selected;
                const meta = SPORT_META[sport];
                return (
                    <Pressable
                        key={sport}
                        accessibilityRole="button"
                        accessibilityLabel={meta.label}
                        accessibilityState={{ selected: isSelected, disabled }}
                        disabled={disabled}
                        onPress={() => onSelect(sport)}
                        style={[styles.option, isSelected && styles.optionSelected]}
                    >
                        <MaterialCommunityIcons
                            name={meta.icon}
                            size={26}
                            color={isSelected ? colors.white : colors.textMuted}
                        />
                        <Text style={[styles.label, isSelected && styles.labelSelected]}>{meta.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 8,
    },
    disabled: {
        opacity: 0.5,
    },
    option: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    optionSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textMuted,
    },
    labelSelected: {
        color: colors.white,
    },
});