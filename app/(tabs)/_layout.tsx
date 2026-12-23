import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: React.ComponentProps<typeof FontAwesome>['color'];
}) {
  return <FontAwesome size={22} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#71717a',
        tabBarStyle: {
          backgroundColor: '#09090b',
          borderTopColor: '#27272a',
        },
        headerStyle: {
          backgroundColor: '#09090b',
        },
        headerTintColor: '#fff',
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Vault',
          tabBarIcon: ({ color }) => <TabBarIcon name="shield" color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Markets',
          tabBarIcon: ({ color }) => <TabBarIcon name="line-chart" color={color as string} />,
        }}
      />
    </Tabs>
  );
}