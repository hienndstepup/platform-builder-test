import { Form, Modal, Input, Select } from "antd";
import { useEffect, useMemo, useState } from "react";


interface IFieldsInputModalProps {
  initialValue: string;
  fields: any[];
  isOpen: boolean;
  onConfirm: (data: string) => void;
  onCancel: () => void;
}

const FieldsInputModal = ({initialValue, fields, isOpen, onConfirm, onCancel}: IFieldsInputModalProps) => {
  const [form] = Form.useForm<any>();
  const [initFormValue, setInitFormValue] = useState({})

  const template = useMemo(() => fields.map(field => field.name)
    .reduce((acc: any, key, index) => {
      acc[key] = "";
      return acc;
    }, {})
  , [fields])

  useEffect(() => {
    let base = template
    let _init: any = {}
    try {
      _init = JSON.parse(initialValue)
    }
    catch (e) {
      _init = {}
    }
    for (const key in _init) {
      if (_init[key]) {
        base[key] = _init[key]
      }
    }
    for (const item of fields) {
      if (item.fixed) {
        base[item.name] = item.fixed
      }
    }

    setInitFormValue(base)

  }, [initialValue, template, fields])

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onConfirm(JSON.stringify(values));
    } catch (error) {
      // Form validation failed, don't proceed
      console.log(error)
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  const renderFormItem = (field: any) => {
    if (field.fixed) {
      return (
        <Input
          value={field.fixed}
          disabled
        />
      )
    }

    if (field.enum) {
      return (
        <Select placeholder={`Select ${field.name}`}>
          {field.enum.map((option: string, index: number) => (
            <Select.Option key={index} value={option}>
              {option}
            </Select.Option>
          ))}
        </Select>
      );
    }
    return (
      <Input
        type={field.isNumber && "number"}
        placeholder={`Enter ${field.name}`}
        autoFocus
      />
    );
  };

  return (
    <Modal
      title="Fill the child values"
      open={isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="Save"
      cancelText="Cancel"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={initFormValue}
      >
        {fields.map((field, index) => {
          return (
            <Form.Item
              key={`${field.name}-${index}`}
              name={field.name}
              label={field.name}
            >
              {renderFormItem(field)}
            </Form.Item>
          )
        })}
      </Form>
    </Modal>
  )
}

export default FieldsInputModal;

