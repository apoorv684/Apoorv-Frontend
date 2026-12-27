import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { contractsService } from '../../services/index.js';
import { ContractDetailDrawer } from './ContractDetailDrawer.jsx';
import { ContractFilters } from './ContractFilters.jsx';
import { ContractOverviewStrip } from './ContractOverviewStrip.jsx';
import { ContractsTable } from './ContractsTable.jsx';

export function ContractsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [flagFilter, setFlagFilter] = useState('all');

  const contracts = useAsyncData(({ signal }) => contractsService.listContracts({ signal }), []);
  const allContracts = useMemo(() => contracts.data ?? [], [contracts.data]);

  const selectedContractId = searchParams.get('contract');
  const selectedContract = useMemo(
    () => allContracts.find((item) => item.id === selectedContractId) ?? null,
    [allContracts, selectedContractId],
  );

  const serviceOptions = useMemo(() => {
    const services = Array.from(new Set(allContracts.map((c) => c.service))).sort();
    return [{ value: 'all', label: 'All services' }, ...services.map((s) => ({ value: s, label: s }))];
  }, [allContracts]);

  const methodOptions = useMemo(() => {
    const methods = Array.from(new Set(allContracts.map((c) => c.method))).sort();
    return [{ value: 'all', label: 'All methods' }, ...methods.map((m) => ({ value: m, label: m }))];
  }, [allContracts]);

  const filteredContracts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allContracts.filter((contract) => {
      if (serviceFilter !== 'all' && contract.service !== serviceFilter) {
        return false;
      }
      if (methodFilter !== 'all' && contract.method !== methodFilter) {
        return false;
      }
      if (flagFilter === 'has_review' && contract.reviewCount <= 0) {
        return false;
      }
      if (flagFilter === 'has_suppressed' && contract.suppressedCount <= 0) {
        return false;
      }
      if (flagFilter === 'unsupported_arrays' && !contract.hasUnsupportedArrays) {
        return false;
      }
      if (query) {
        const haystack = `${contract.endpoint} ${contract.service} ${contract.analysisId}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [allContracts, flagFilter, methodFilter, search, serviceFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    serviceFilter !== 'all' ||
    methodFilter !== 'all' ||
    flagFilter !== 'all';

  function handleClearFilters() {
    setSearch('');
    setServiceFilter('all');
    setMethodFilter('all');
    setFlagFilter('all');
  }

  function handleSelectContract(contract) {
    setSearchParams({ contract: contract.id });
  }

  function handleCloseDrawer() {
    const next = new URLSearchParams(searchParams);
    next.delete('contract');
    setSearchParams(next);
  }

  return (
    <>
      <PageHeader
        title="Contracts"
        description="Monitor JSON REST API contracts, filter drift signals, and inspect exact agreed output payloads per endpoint."
        meta={
          <Badge variant="warning" dot>
            Mock snapshot
          </Badge>
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={contracts.refetch}
              title="Re-reads local mock contracts through contractsService"
            >
              <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Reload Mock Data</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled
              title="Live endpoint scanning requires the FastAPI backend"
            >
              <Play size={12} strokeWidth={1.75} aria-hidden="true" />
              <span>Run Live Check</span>
            </Button>
          </>
        }
      />

      <ContractOverviewStrip contracts={allContracts} isLoading={contracts.isLoading} />

      <ContractFilters
        search={search}
        onSearchChange={setSearch}
        serviceFilter={serviceFilter}
        onServiceChange={setServiceFilter}
        serviceOptions={serviceOptions}
        methodFilter={methodFilter}
        onMethodChange={setMethodFilter}
        methodOptions={methodOptions}
        flagFilter={flagFilter}
        onFlagChange={setFlagFilter}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        visibleCount={filteredContracts.length}
        totalCount={allContracts.length}
      />

      <ContractsTable
        contracts={filteredContracts}
        isLoading={contracts.isLoading}
        error={contracts.error}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        selectedContractId={selectedContract?.id ?? null}
        onSelectContract={handleSelectContract}
      />

      <ContractDetailDrawer contract={selectedContract} onClose={handleCloseDrawer} />
    </>
  );
}
