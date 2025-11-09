import React from 'react';
import { useFormFields } from 'payload/components/forms';
import { TextField } from 'payload/forms';
import { useDocumentInfo } from 'payload/components/utilities';
import { useConfig } from 'payload/components/utilities';

const format = (val: string): string =>
  val
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '')
    .toLowerCase();

type Props = {
  path: string;
  name?: string;
  admin?: {
    placeholder?: string;
    autoComplete?: string;
  };
  label?: string;
  required?: boolean;
  validate?: (value: string) => true | string;
};

export const SlugField: React.FC<Props> = ({
  path,
  name,
  admin,
  label,
  required,
  validate,
}) => {
  const { getFieldState } = useFormFields(([fields]) => ({
    getFieldState: fields[path]?.value as string,
  }));

  const { id } = useDocumentInfo();
  const { serverURL } = useConfig();

  return (
    <div>
      <TextField
        path={path}
        name={name}
        admin={admin}
        label={label}
        required={required}
        validate={validate}
      />
      <div style={{ marginTop: '0.5rem' }}>
        <small>
          {serverURL}/news/{getFieldState || ':slug'}
        </small>
      </div>
    </div>
  );
};

export default SlugField;
