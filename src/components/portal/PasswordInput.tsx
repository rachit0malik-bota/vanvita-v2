'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { VStack } from '@astryxdesign/core/Layout';
import { StackItem } from '@astryxdesign/core/Stack';
import { TextInput } from '@astryxdesign/core/TextInput';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';

interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  htmlName: string;
  autoComplete?: string;
  placeholder?: string;
  isRequired?: boolean;
}

export function PasswordInput({
  label,
  value,
  onChange,
  htmlName,
  autoComplete,
  placeholder,
  isRequired = false,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const toggleLabel = isVisible ? 'Hide password' : 'Show password';

  return (
    <VStack width="100%" className="relative">
      <TextInput
        label={label}
        type={isVisible ? 'text' : 'password'}
        htmlName={htmlName}
        autoComplete={autoComplete}
        isRequired={isRequired}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        width="100%"
        controlClassName="pe-8"
      />
      <StackItem className="absolute end-1 bottom-0.5 z-10">
        <IconButton
          label={toggleLabel}
          tooltip={toggleLabel}
          variant="ghost"
          size="sm"
          type="button"
          icon={<Icon icon={isVisible ? EyeOff : Eye} />}
          onClick={() => setIsVisible((visible) => !visible)}
        />
      </StackItem>
    </VStack>
  );
}
