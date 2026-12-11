// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0
import React, { useEffect, useState } from 'react';
import AppLayout from '@cloudscape-design/components/app-layout';
import Box from '@cloudscape-design/components/box';
import BreadcrumbGroup from '@cloudscape-design/components/breadcrumb-group';
import Button from '@cloudscape-design/components/button';
import ColumnLayout from '@cloudscape-design/components/column-layout';
import Container from '@cloudscape-design/components/container';
import ContentLayout from '@cloudscape-design/components/content-layout';
import Header from '@cloudscape-design/components/header';
import LineChart from '@cloudscape-design/components/line-chart';
import BarChart from '@cloudscape-design/components/bar-chart';
import Pagination from '@cloudscape-design/components/pagination';
import SpaceBetween from '@cloudscape-design/components/space-between';
import StatusIndicator, { StatusIndicatorProps } from '@cloudscape-design/components/status-indicator';
import Table from '@cloudscape-design/components/table';
import TextFilter from '@cloudscape-design/components/text-filter';
import Toggle from '@cloudscape-design/components/toggle';
import { useCollection } from '@cloudscape-design/collection-hooks';

import * as localStorage from '../../common/local-storage';

import '@cloudscape-design/global-styles/dark-mode-utils.css';
import '../../styles/base.scss';

interface NetworkDevice {
  id: string;
  name: string;
  type: string;
  ipAddress: string;
  location: string;
  status: 'Online' | 'Offline' | 'Degraded';
  bandwidth: string;
  firmware: string;
  lastSeen: string;
}

const devices: NetworkDevice[] = [
  { id: 'd-01', name: 'core-router-01', type: 'Router', ipAddress: '10.0.0.1', location: 'US East (N. Virginia)', status: 'Online', bandwidth: '10 Gbps', firmware: '4.2.1', lastSeen: '2026-12-11 09:42' },
  { id: 'd-02', name: 'core-router-02', type: 'Router', ipAddress: '10.0.0.2', location: 'US West (Oregon)', status: 'Online', bandwidth: '10 Gbps', firmware: '4.2.1', lastSeen: '2026-12-11 09:41' },
  { id: 'd-03', name: 'edge-switch-14', type: 'Switch', ipAddress: '10.0.4.14', location: 'EU (Frankfurt)', status: 'Degraded', bandwidth: '1 Gbps', firmware: '3.8.0', lastSeen: '2026-12-11 09:38' },
  { id: 'd-04', name: 'edge-switch-15', type: 'Switch', ipAddress: '10.0.4.15', location: 'EU (Ireland)', status: 'Online', bandwidth: '1 Gbps', firmware: '3.8.2', lastSeen: '2026-12-11 09:42' },
  { id: 'd-05', name: 'fw-perimeter-01', type: 'Firewall', ipAddress: '10.0.10.1', location: 'US East (N. Virginia)', status: 'Online', bandwidth: '5 Gbps', firmware: '7.1.4', lastSeen: '2026-12-11 09:42' },
  { id: 'd-06', name: 'fw-perimeter-02', type: 'Firewall', ipAddress: '10.0.10.2', location: 'Asia Pacific (Tokyo)', status: 'Offline', bandwidth: '5 Gbps', firmware: '7.0.9', lastSeen: '2026-12-10 22:15' },
  { id: 'd-07', name: 'ap-floor3-07', type: 'Access point', ipAddress: '10.1.3.7', location: 'US West (Oregon)', status: 'Online', bandwidth: '1.2 Gbps', firmware: '2.5.3', lastSeen: '2026-12-11 09:40' },
  { id: 'd-08', name: 'ap-floor3-08', type: 'Access point', ipAddress: '10.1.3.8', location: 'US West (Oregon)', status: 'Degraded', bandwidth: '1.2 Gbps', firmware: '2.4.9', lastSeen: '2026-12-11 09:30' },
  { id: 'd-09', name: 'lb-app-01', type: 'Load balancer', ipAddress: '10.2.0.10', location: 'Asia Pacific (Sydney)', status: 'Online', bandwidth: '10 Gbps', firmware: '5.6.0', lastSeen: '2026-12-11 09:42' },
  { id: 'd-10', name: 'lb-app-02', type: 'Load balancer', ipAddress: '10.2.0.11', location: 'Asia Pacific (Sydney)', status: 'Online', bandwidth: '10 Gbps', firmware: '5.6.0', lastSeen: '2026-12-11 09:41' },
  { id: 'd-11', name: 'vpn-gw-01', type: 'VPN gateway', ipAddress: '10.3.0.1', location: 'EU (Frankfurt)', status: 'Online', bandwidth: '2 Gbps', firmware: '6.2.2', lastSeen: '2026-12-11 09:42' },
  { id: 'd-12', name: 'vpn-gw-02', type: 'VPN gateway', ipAddress: '10.3.0.2', location: 'Asia Pacific (Tokyo)', status: 'Offline', bandwidth: '2 Gbps', firmware: '6.1.8', lastSeen: '2026-12-09 17:03' },
];

const statusType: Record<NetworkDevice['status'], StatusIndicatorProps.Type> = {
  Online: 'success',
  Degraded: 'warning',
  Offline: 'error',
};

const hours = Array.from({ length: 24 }, (_, i) => new Date(Date.UTC(2026, 11, 10, i + 1)));
const inbound = [42, 38, 35, 33, 36, 48, 65, 88, 112, 130, 142, 150, 148, 152, 145, 138, 140, 128, 110, 95, 80, 66, 55, 47];
const outbound = [28, 25, 22, 21, 24, 32, 44, 60, 78, 92, 101, 108, 105, 110, 104, 99, 98, 90, 76, 66, 55, 45, 38, 31];

const creditDays = ['Dec 5', 'Dec 6', 'Dec 7', 'Dec 8', 'Dec 9', 'Dec 10', 'Dec 11'];
const dataTransferCredits = [320, 345, 310, 360, 385, 372, 298];
const vpnCredits = [110, 118, 105, 122, 130, 126, 96];
const firewallCredits = [75, 80, 72, 85, 88, 84, 70];

const hourFormatter = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });

export default function NetworkDashboard() {
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.load<boolean>('Awsui-Theme-Mode') ?? false);

  useEffect(() => {
    const theme = darkMode ? 'awsui-dark-mode' : 'awsui-light-mode';
    document.body.classList.remove('awsui-dark-mode', 'awsui-light-mode');
    document.body.classList.add(theme);
    localStorage.save('Awsui-Theme-Mode', darkMode);
  }, [darkMode]);

  const { items, actions, filteredItemsCount, collectionProps, filterProps, paginationProps } = useCollection(devices, {
    filtering: {
      empty: (
        <Box textAlign="center" color="inherit">
          <b>No devices</b>
        </Box>
      ),
      noMatch: (
        <Box textAlign="center" color="inherit">
          <SpaceBetween size="xxs">
            <b>No matches</b>
            <Button onClick={() => actions.setFiltering('')}>Clear filter</Button>
          </SpaceBetween>
        </Box>
      ),
    },
    pagination: { pageSize: 8 },
    sorting: {},
  });

  return (
    <AppLayout
      navigationHide
      toolsHide
      breadcrumbs={
        <BreadcrumbGroup
          ariaLabel="Breadcrumb navigation"
          items={[
            { text: 'Home', href: '/' },
            { text: 'Network dashboard', href: '/network-dashboard' },
          ]}
        />
      }
      content={
        <ContentLayout
          header={
            <Header
              variant="h1"
              description="Monitor network usage, credits consumption, and the health of your network devices."
              actions={
                <Toggle
                  checked={darkMode}
                  onChange={({ detail }) => setDarkMode(detail.checked)}
                  ariaLabel="Toggle dark mode"
                >
                  Dark mode
                </Toggle>
              }
            >
              Network dashboard
            </Header>
          }
        >
          <SpaceBetween size="l">
            <ColumnLayout columns={2}>
              <Container header={<Header variant="h2" description="Last 24 hours">Network usage</Header>}>
                <LineChart
                  series={[
                    { title: 'Inbound', type: 'line', data: hours.map((x, i) => ({ x, y: inbound[i] })) },
                    { title: 'Outbound', type: 'line', data: hours.map((x, i) => ({ x, y: outbound[i] })) },
                  ]}
                  xScaleType="time"
                  xDomain={[hours[0], hours[hours.length - 1]]}
                  yDomain={[0, 200]}
                  xTitle="Time (UTC)"
                  yTitle="Throughput (Mbps)"
                  height={260}
                  hideFilter
                  ariaLabel="Network usage line chart"
                  ariaDescription="Inbound and outbound network throughput in Mbps over the last 24 hours."
                  i18nStrings={{
                    xTickFormatter: hourFormatter,
                    legendAriaLabel: 'Legend',
                    chartAriaRoleDescription: 'line chart',
                  }}
                  empty={<Box textAlign="center">No data available</Box>}
                  noMatch={<Box textAlign="center">No matching data</Box>}
                />
              </Container>

              <Container header={<Header variant="h2" description="Last 7 days">Credits used</Header>}>
                <BarChart
                  series={[
                    { title: 'Data transfer', type: 'bar', data: creditDays.map((x, i) => ({ x, y: dataTransferCredits[i] })) },
                    { title: 'VPN', type: 'bar', data: creditDays.map((x, i) => ({ x, y: vpnCredits[i] })) },
                    { title: 'Firewall', type: 'bar', data: creditDays.map((x, i) => ({ x, y: firewallCredits[i] })) },
                  ]}
                  xDomain={creditDays}
                  yDomain={[0, 600]}
                  xScaleType="categorical"
                  stackedBars
                  xTitle="Day"
                  yTitle="Credits"
                  height={260}
                  hideFilter
                  ariaLabel="Credits used bar chart"
                  ariaDescription="Stacked bar chart of credits used per day by service over the last 7 days."
                  i18nStrings={{ legendAriaLabel: 'Legend', chartAriaRoleDescription: 'bar chart' }}
                  empty={<Box textAlign="center">No data available</Box>}
                  noMatch={<Box textAlign="center">No matching data</Box>}
                />
              </Container>
            </ColumnLayout>

            <Table
              {...collectionProps}
              ariaLabels={{ tableLabel: 'Network devices' }}
              variant="container"
              columnDefinitions={[
                { id: 'name', header: 'Device name', cell: d => d.name, sortingField: 'name', isRowHeader: true },
                { id: 'type', header: 'Type', cell: d => d.type, sortingField: 'type' },
                { id: 'ip', header: 'IP address', cell: d => d.ipAddress, sortingField: 'ipAddress' },
                { id: 'location', header: 'Location', cell: d => d.location, sortingField: 'location' },
                {
                  id: 'status',
                  header: 'Status',
                  cell: d => <StatusIndicator type={statusType[d.status]}>{d.status}</StatusIndicator>,
                  sortingField: 'status',
                },
                { id: 'bandwidth', header: 'Bandwidth', cell: d => d.bandwidth, sortingField: 'bandwidth' },
                { id: 'firmware', header: 'Firmware', cell: d => d.firmware, sortingField: 'firmware' },
                { id: 'lastSeen', header: 'Last seen (UTC)', cell: d => d.lastSeen, sortingField: 'lastSeen' },
              ]}
              items={items}
              header={<Header counter={`(${devices.length})`}>Network devices</Header>}
              filter={
                <TextFilter
                  {...filterProps}
                  filteringPlaceholder="Find network devices"
                  filteringAriaLabel="Filter network devices"
                  countText={`${filteredItemsCount} ${filteredItemsCount === 1 ? 'match' : 'matches'}`}
                />
              }
              pagination={
                <Pagination
                  {...paginationProps}
                  ariaLabels={{
                    nextPageLabel: 'Next page',
                    previousPageLabel: 'Previous page',
                    pageLabel: pageNumber => `Page ${pageNumber} of all pages`,
                  }}
                />
              }
            />
          </SpaceBetween>
        </ContentLayout>
      }
    />
  );
}
