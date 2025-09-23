import { StyleSheet, Text, TextInput, View } from "react-native";

import ErrorIcon from "../components/ErrorIcon";

const EmailInput = ({
  email,
  setEmail,
  error,
  isFocused,
  onFocus,
  onBlur,
}) => (
  <>
    <Text style={styles.title}>E-mail</Text>
    <TextInput
      placeholder="Email"
      style={[
        styles.input,
        error ? styles.errorInput : null,
        isFocused ? styles.focusedInput : null,
      ]}
      value={email}
      onChangeText={setEmail}
      onFocus={onFocus}
      onBlur={onBlur}
    />
    {error ? (
      <View style={styles.errorContainer}>
        <ErrorIcon />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    ) : null}
  </>
);

export default EmailInput; // Changed to default export

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    padding: 15,
    marginVertical: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderColor: "#E2E8F0",
  },
  errorInput: {
    borderColor: "red",
  },
  focusedInput: {
    borderColor: "green",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -5,
    marginBottom: 10,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginLeft: 5,
  },
  title: {
    marginTop: 5,
    marginLeft: 2,
  },
});