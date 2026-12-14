import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';

type Choice = {
  value: string;
  label: string;
  detail?: string;
  icon?: LucideIcon;
};
type Props = {
  id: string;
  label: string;
  value: string;
  options: Choice[];
  onChange: (value: string) => void;
  className?: string;
};

export function Picker({
  id,
  label,
  value,
  options,
  onChange,
  className = ''
}: Props) {
  const selected = options.find(item => item.value === value);
  const Icon = selected?.icon;
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        type="button"
        id={id}
        className={'picker ' + className}
        aria-label={label}
        data-value={value}
      >
        {Icon && <Icon className="picker-icon" aria-hidden />}
        <Select.Value placeholder={label} />
        <Select.Icon asChild>
          <ChevronDown className="picker-arrow" aria-hidden />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          className="picker-popup"
          align="start"
          sideOffset={6}
          collisionPadding={10}
          aria-label={label}
        >
          <Select.Viewport className="picker-options">
            <Select.Group>
              <Select.Label className="picker-heading">{label}</Select.Label>
              {options.map(({ value, label, detail, icon: ItemIcon }) => (
                <Select.Item
                  key={value}
                  value={value}
                  textValue={label}
                  className="picker-item"
                  data-value={value}
                >
                  {ItemIcon && <ItemIcon aria-hidden />}
                  <Select.ItemText>{label}</Select.ItemText>
                  {detail && <small>{detail}</small>}
                  <Select.ItemIndicator>
                    <Check aria-hidden />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Group>
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
