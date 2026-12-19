<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api/client'
import type { TicketDetails } from '@/api/types'
import { useBoard } from '@/composables/useBoard'
import { ageLabel, fmt, PEOPLE, STATUS_LABEL, ticketCode } from '@/format'
import { useNow } from '@/composables/useNow'
import AiBadge from './AiBadge.vue'
import AuditLog from './AuditLog.vue'
import CommentsPanel from './CommentsPanel.vue'
import SheetLayer from './SheetLayer.vue'
import UserAvatar from './UserAvatar.vue'

type Tab = 'comments' | 'audit'

const props = defineProps<{ id: number }>()

const router = useRouter()
const { run, deleteTicket, boardRoute } = useBoard()

const ticket = ref<TicketDetails | null>(null)
const now = useNow()
const age = computed(() => (ticket.value ? ageLabel(ticket.value.status_changed_at, now.value) : ''))
const missing = ref(false)
const tab = ref<Tab>('comments')
const draft = ref('')
const confirmingDelete = ref(false)
const deleting = ref(false)
// Set when this ticket was just created: its description editor opens and a new one can follow...
const justCreated = ref(false)
const descriptionInput = useTemplateRef<HTMLTextAreaElement>('descriptionInput')

const editingDescription = ref(false)
const descriptionDraft = ref('')
const savingDescription = ref(false)

// Highlight comments and audit entries that appeared since the ticket was last loaded...
const freshComments = ref(new Set<number>())
const freshEvents = ref(new Set<number>())

async function load() {
  try {
    const next = await api.ticket(props.id)
    const previous = ticket.value?.id === next.id ? ticket.value : null
    const newIds = <T extends { id: number }>(now: T[], before: T[] | undefined) =>
      new Set(before ? now.filter((x) => !before.some((y) => y.id === x.id)).map((x) => x.id) : [])

    freshComments.value = newIds(next.comments, previous?.comments)
    freshEvents.value = newIds(next.events, previous?.events)
    ticket.value = next
    missing.value = false
  } catch {
    missing.value = true
  }
}

watch(
  () => props.id,
  async () => {
    ticket.value = null
    tab.value = 'comments'
    draft.value = ''
    confirmingDelete.value = false
    editingDescription.value = false
    justCreated.value = router.options.history.state?.created === true
    await load()
    if (justCreated.value && ticket.value) await startEditingDescription()
  },
  { immediate: true },
)

async function startEditingDescription() {
  descriptionDraft.value = ticket.value?.description ?? ''
  editingDescription.value = true
  await nextTick()
  descriptionInput.value?.focus()
}

function cancelDescription(event?: KeyboardEvent) {
  event?.preventDefault() // Esc leaves the editor, not the page...
  editingDescription.value = false
}

async function saveDescription() {
  if (savingDescription.value) return
  savingDescription.value = true
  const saved = await run(async () => {
    await api.updateTicket(props.id, { description: descriptionDraft.value.trim() || null })
    await load()
  })
  savingDescription.value = false
  if (saved) editingDescription.value = false
}

const close = () => router.push(boardRoute.value)

async function addComment(body: string) {
  const added = await run(async () => {
    await api.addComment(props.id, body)
    await load()
  })
  if (added) draft.value = ''
}

async function confirmDelete() {
  if (deleting.value) return
  deleting.value = true
  const deleted = await deleteTicket(props.id)
  deleting.value = false
  if (deleted) close()
}

</script>

<template>
  <SheetLayer labelledby="ticketTitle">
    <template v-if="justCreated" #nav>
      or <RouterLink :to="{ name: 'new-ticket' }" class="back-link">create a new ticket</RouterLink>
    </template>

          <p v-if="missing" class="sheet-missing">
            This ticket doesn't exist anymore.
            <RouterLink :to="boardRoute">Go to the board</RouterLink>
          </p>

          <template v-else-if="ticket">
            <header class="sheet-head">
              <span class="ticket-id">{{ ticketCode(ticket.id) }}</span>
              <span class="tag">{{ ticket.tag }}</span>
              <AiBadge v-if="ticket.ai" label="Created by AI" />
            </header>

            <h1 id="ticketTitle" class="sheet-title">{{ ticket.title }}</h1>
            <div class="meta">
              <div>
                <span class="status-pill" :data-status="ticket.status">
                  {{ STATUS_LABEL[ticket.status] }}
                </span>
                <span class="meta-note">for {{ age }}</span>
              </div>
              <div>
                Assigned to
                <UserAvatar :who="ticket.assignee" :title="PEOPLE[ticket.assignee]" />
              </div>
              <div>Created {{ fmt(ticket.created_at) }}</div>
            </div>

            <section class="segment">
              <h3>Description</h3>
              <form v-if="editingDescription" class="description-editor" @submit.prevent="saveDescription">
                <textarea
                  ref="descriptionInput"
                  v-model="descriptionDraft"
                  rows="10"
                  aria-label="Description"
                  placeholder="Describe the work: what needs doing, why, and anything that helps get it done."
                  @keydown.esc="cancelDescription"
                  @keydown.enter.meta.exact.prevent="saveDescription"
                  @keydown.enter.ctrl.exact.prevent="saveDescription"
                ></textarea>
                <div class="editor-actions">
                  <button type="submit" class="btn-green" :disabled="savingDescription">Save</button>
                  <button type="button" class="link-quiet" @click="cancelDescription()">Cancel</button>
                </div>
              </form>
              <p
                v-else-if="ticket.description"
                class="full-description editable"
                role="button"
                tabindex="0"
                title="Click to edit the description"
                @click="startEditingDescription"
                @keydown.enter.prevent="startEditingDescription"
              >{{ ticket.description }}</p>
              <button v-else class="add-description" @click="startEditingDescription">
                Add a description
              </button>
            </section>


            <section class="segment tabs-segment">
              <div class="tabs" role="tablist">
                <button
                  id="tab-comments"
                  class="tab"
                  role="tab"
                  aria-controls="panel-comments"
                  :aria-selected="tab === 'comments'"
                  :tabindex="tab === 'comments' ? 0 : -1"
                  @click="tab = 'comments'"
                >
                  Comments <span class="tab-count">{{ ticket.comments.length }}</span>
                </button>
                <button
                  id="tab-audit"
                  class="tab"
                  role="tab"
                  aria-controls="panel-audit"
                  :aria-selected="tab === 'audit'"
                  :tabindex="tab === 'audit' ? 0 : -1"
                  @click="tab = 'audit'"
                >
                  Audit &amp; logs <span class="tab-count">{{ ticket.events.length }}</span>
                </button>
              </div>

              <div
                id="panel-comments"
                class="tab-panel"
                role="tabpanel"
                aria-labelledby="tab-comments"
                :hidden="tab !== 'comments'"
              >
                <CommentsPanel
                  v-model:draft="draft"
                  :comments="ticket.comments"
                  :fresh="freshComments"
                  @add="addComment"
                />
              </div>
              <div
                id="panel-audit"
                class="tab-panel"
                role="tabpanel"
                aria-labelledby="tab-audit"
                :hidden="tab !== 'audit'"
              >
                <AuditLog :events="ticket.events" :fresh="freshEvents" />
              </div>
            </section>

            <footer class="sheet-foot">
              <div v-if="confirmingDelete" class="delete-confirm" role="alert">
                <span>Delete this ticket, its comments and its history? This can't be undone.</span>
                <button class="link-quiet" @click="confirmingDelete = false">Cancel</button>
                <button class="btn-danger" :disabled="deleting" @click="confirmDelete">
                  Yes, delete it
                </button>
              </div>
              <button v-else class="quiet-delete" @click="confirmingDelete = true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                </svg>
                Delete this ticket
              </button>
            </footer>
          </template>
  </SheetLayer>
</template>
