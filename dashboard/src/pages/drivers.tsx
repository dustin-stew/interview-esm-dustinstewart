import {
  DataTable,
  DateField,
  List,
  Show,
  SimpleShowLayout,
  TextField,
  UrlField,
  Create,
  Edit,
  SimpleForm,
  TextInput,
  DateInput,
  EditButton,
} from "react-admin";

export const DriverList = () => (
  <List>
    <DataTable>
      <DataTable.Col source="id" />
      <DataTable.Col source="driver_ref" />
      <DataTable.Col source="number" />
      <DataTable.Col source="code" />
      <DataTable.Col source="forename" />
      <DataTable.Col source="surname" />
      <DataTable.Col source="dob">
        <DateField source="dob" />
      </DataTable.Col>
      <DataTable.Col source="nationality" />
      <DataTable.Col source="url">
        <UrlField source="url" />
      </DataTable.Col>
      <DataTable.Col label="">
        <EditButton />
      </DataTable.Col>
    </DataTable>
  </List>
);

export const DriverShow = () => (
  <Show>
    <SimpleShowLayout>
      <TextField source="id" />
      <TextField source="driver_ref" />
      <TextField source="number" />
      <TextField source="code" />
      <TextField source="forename" />
      <TextField source="surname" />
      <DateField source="dob" />
      <TextField source="nationality" />
      <UrlField source="url" />
    </SimpleShowLayout>
  </Show>
);

const DriverForm = () => (
  <SimpleForm>
    <TextInput source="driver_ref" label="Driver Ref" />
    <TextInput source="number" />
    <TextInput source="code" />
    <TextInput source="forename" />
    <TextInput source="surname" />
    <DateInput source="dob" label="Date of Birth" />
    <TextInput source="nationality" />
    <TextInput source="url" />
  </SimpleForm>
);

export const DriverCreate = () => (
  <Create>
    <DriverForm />
  </Create>
);

export const DriverEdit = () => (
  <Edit>
    <DriverForm />
  </Edit>
);
