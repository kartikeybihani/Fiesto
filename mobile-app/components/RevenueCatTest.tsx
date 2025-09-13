import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import PurchasesService from "../utils/PurchasesService";

interface TestResult {
  success: boolean;
  error?: string;
  details?: any;
}

export default function RevenueCatTest() {
  const [testResults, setTestResults] = useState<TestResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runTest = async () => {
    setIsLoading(true);
    try {
      const purchasesService = PurchasesService.getInstance();

      // Initialize the service
      const initialized = await purchasesService.initialize();

      if (!initialized) {
        setTestResults({
          success: false,
          error: "Failed to initialize PurchasesService",
        });
        return;
      }

      // Test the connection
      const result = await purchasesService.testConnection();
      setTestResults(result);
    } catch (error: any) {
      setTestResults({
        success: false,
        error: error.message || "Unknown error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RevenueCat Connection Test</Text>

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={runTest}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Testing..." : "Test Connection"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.clearButton} onPress={clearResults}>
        <Text style={styles.clearButtonText}>Clear Results</Text>
      </TouchableOpacity>

      {testResults && (
        <ScrollView style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>
            {testResults.success ? "✅ Test Passed" : "❌ Test Failed"}
          </Text>

          {testResults.error && (
            <Text style={styles.errorText}>Error: {testResults.error}</Text>
          )}

          {testResults.details && (
            <View style={styles.detailsContainer}>
              <Text style={styles.detailsTitle}>Details:</Text>
              <Text style={styles.detailsText}>
                {JSON.stringify(testResults.details, null, 2)}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f5f5f5",
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
  clearButton: {
    backgroundColor: "#FF3B30",
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  clearButtonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
  resultsContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  errorText: {
    color: "#FF3B30",
    marginBottom: 10,
  },
  detailsContainer: {
    marginTop: 10,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  detailsText: {
    fontFamily: "monospace",
    fontSize: 12,
    backgroundColor: "#f8f8f8",
    padding: 10,
    borderRadius: 4,
  },
});
