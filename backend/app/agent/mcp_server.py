"""
MCP Server with 7 todo management tools for Phase III AI Chatbot.

Implements the user_id factory pattern:
- Each request creates a new MCP server instance
- user_id is bound via closure (not exposed to LLM)
- All tools filter queries by user_id for security

Tools:
1. add_task - Add a new task
2. list_tasks - List tasks with optional filter
3. get_task - Get single task details
4. update_task - Update task fields
5. delete_task - Delete a task
6. complete_task - Mark task as completed
7. uncomplete_task - Reopen a completed task

Security:
- user_id injected via closure, not LLM parameter
- All queries filter by user_id
- Tools return human-readable strings (not JSON)
"""

from uuid import UUID
from typing import Optional
from datetime import datetime

from sqlmodel import Session, select, func

from app.models.task import Task


class TodoMCPTools:
    """
    MCP tools for todo management, scoped to a specific user.

    This class implements the factory pattern - each instance is bound
    to a specific user_id via the constructor, ensuring all operations
    are user-scoped without exposing user_id to the LLM.
    """

    def __init__(self, user_id: UUID, session: Session):
        """
        Create MCP tools scoped to a specific user.

        Args:
            user_id: UUID of the authenticated user (from JWT)
            session: SQLModel database session
        """
        self.user_id = user_id
        self.session = session

    def add_task(self, title: str, description: str = "") -> str:
        """
        Add a new task to the user's todo list.

        Args:
            title: Task title (required, 1-200 characters)
            description: Optional task description

        Returns:
            Human-readable confirmation message
        """
        if not title or len(title.strip()) == 0:
            return "Error: Task title is required and cannot be empty."

        if len(title) > 200:
            return "Error: Task title must be 200 characters or less."

        task = Task(
            title=title.strip(),
            description=description.strip() if description else None,
            user_id=self.user_id,
            completed=False,
        )

        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)

        return f"Task '{task.title}' has been added to your list."

    def list_tasks(self, status: str = "all", limit: int = 20) -> str:
        """
        List the user's tasks with optional filtering.

        Args:
            status: Filter by status - "all", "active", or "completed"
            limit: Maximum number of tasks to return (default 20)

        Returns:
            Formatted task list as human-readable string
        """
        # Build query
        statement = select(Task).where(Task.user_id == self.user_id)

        # Apply status filter
        if status == "active":
            statement = statement.where(Task.completed == False)
        elif status == "completed":
            statement = statement.where(Task.completed == True)
        # "all" means no filter

        # Apply limit and order
        statement = statement.order_by(Task.created_at.desc()).limit(limit)

        tasks = self.session.exec(statement).all()

        if not tasks:
            if status == "active":
                return "You have no pending tasks. Great job!"
            elif status == "completed":
                return "You haven't completed any tasks yet."
            else:
                return "You don't have any tasks yet. Would you like to add one?"

        # Format task list
        status_label = {
            "all": "",
            "active": "pending ",
            "completed": "completed ",
        }.get(status, "")

        lines = [f"You have {len(tasks)} {status_label}task{'s' if len(tasks) != 1 else ''}:"]

        for i, task in enumerate(tasks, 1):
            status_indicator = "✓" if task.completed else "○"
            status_text = "done" if task.completed else "pending"
            lines.append(f"{i}. {status_indicator} {task.title} ({status_text})")

        return "\n".join(lines)

    def get_task(self, task_id: str) -> str:
        """
        Get details of a specific task by ID.

        Args:
            task_id: UUID of the task to retrieve

        Returns:
            Task details as human-readable string
        """
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            return "Error: Invalid task ID format."

        task = self.session.exec(
            select(Task).where(Task.id == task_uuid, Task.user_id == self.user_id)
        ).first()

        if not task:
            return "Task not found. It may have been deleted."

        status = "Completed" if task.completed else "Pending"
        created = task.created_at.strftime("%b %d, %Y")

        result = f"Task: '{task.title}'\nStatus: {status}\nCreated: {created}"

        if task.description:
            result += f"\nDescription: {task.description}"

        return result

    def update_task(
        self,
        task_id: str,
        title: Optional[str] = None,
        description: Optional[str] = None,
    ) -> str:
        """
        Update a task's title or description.

        Args:
            task_id: UUID of the task to update
            title: New title (optional)
            description: New description (optional)

        Returns:
            Confirmation message or error
        """
        if title is None and description is None:
            return "Error: No changes provided. Specify a new title or description."

        try:
            task_uuid = UUID(task_id)
        except ValueError:
            return "Error: Invalid task ID format."

        task = self.session.exec(
            select(Task).where(Task.id == task_uuid, Task.user_id == self.user_id)
        ).first()

        if not task:
            return "Task not found. It may have been deleted."

        changes = []

        if title is not None:
            if len(title.strip()) == 0:
                return "Error: Task title cannot be empty."
            if len(title) > 200:
                return "Error: Task title must be 200 characters or less."
            task.title = title.strip()
            changes.append("title")

        if description is not None:
            task.description = description.strip() if description else None
            changes.append("description")

        task.updated_at = datetime.utcnow()

        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)

        return f"Task updated: '{task.title}' ({', '.join(changes)} changed)"

    def delete_task(self, task_id: str) -> str:
        """
        Permanently delete a task.

        Args:
            task_id: UUID of the task to delete

        Returns:
            Confirmation message or error
        """
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            return "Error: Invalid task ID format."

        task = self.session.exec(
            select(Task).where(Task.id == task_uuid, Task.user_id == self.user_id)
        ).first()

        if not task:
            return "Task not found. It may have been deleted."

        title = task.title
        self.session.delete(task)
        self.session.commit()

        return f"Task '{title}' has been deleted."

    def complete_task(self, task_id: str) -> str:
        """
        Mark a task as completed.

        Args:
            task_id: UUID of the task to complete

        Returns:
            Confirmation message or error
        """
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            return "Error: Invalid task ID format."

        task = self.session.exec(
            select(Task).where(Task.id == task_uuid, Task.user_id == self.user_id)
        ).first()

        if not task:
            return "Task not found. It may have been deleted."

        if task.completed:
            return f"Task '{task.title}' is already completed."

        task.completed = True
        task.updated_at = datetime.utcnow()

        self.session.add(task)
        self.session.commit()

        return f"Task '{task.title}' marked as complete!"

    def uncomplete_task(self, task_id: str) -> str:
        """
        Mark a completed task as not completed (reopen it).

        Args:
            task_id: UUID of the task to reopen

        Returns:
            Confirmation message or error
        """
        try:
            task_uuid = UUID(task_id)
        except ValueError:
            return "Error: Invalid task ID format."

        task = self.session.exec(
            select(Task).where(Task.id == task_uuid, Task.user_id == self.user_id)
        ).first()

        if not task:
            return "Task not found. It may have been deleted."

        if not task.completed:
            return f"Task '{task.title}' is already pending."

        task.completed = False
        task.updated_at = datetime.utcnow()

        self.session.add(task)
        self.session.commit()

        return f"Task '{task.title}' reopened (marked as pending)."

    def get_tools_for_agent(self) -> list[dict]:
        """
        Get tool definitions for the OpenAI Agents SDK.

        Returns:
            List of tool definitions in OpenAI function calling format
        """
        return [
            {
                "type": "function",
                "function": {
                    "name": "add_task",
                    "description": "Add a new task to the user's todo list",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "title": {
                                "type": "string",
                                "description": "Task title (required, 1-200 characters)",
                            },
                            "description": {
                                "type": "string",
                                "description": "Optional task description",
                            },
                        },
                        "required": ["title"],
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "list_tasks",
                    "description": "List the user's tasks. Can filter by completion status.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "status": {
                                "type": "string",
                                "enum": ["all", "active", "completed"],
                                "description": "Filter: 'all' (default), 'active' (pending), or 'completed'",
                            },
                            "limit": {
                                "type": "integer",
                                "description": "Maximum tasks to return (default 20)",
                            },
                        },
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "get_task",
                    "description": "Get details of a specific task by ID",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "task_id": {
                                "type": "string",
                                "description": "UUID of the task",
                            },
                        },
                        "required": ["task_id"],
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "update_task",
                    "description": "Update a task's title or description",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "task_id": {
                                "type": "string",
                                "description": "UUID of the task to update",
                            },
                            "title": {
                                "type": "string",
                                "description": "New title (optional)",
                            },
                            "description": {
                                "type": "string",
                                "description": "New description (optional)",
                            },
                        },
                        "required": ["task_id"],
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "delete_task",
                    "description": "Permanently delete a task. This action cannot be undone.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "task_id": {
                                "type": "string",
                                "description": "UUID of the task to delete",
                            },
                        },
                        "required": ["task_id"],
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "complete_task",
                    "description": "Mark a task as completed",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "task_id": {
                                "type": "string",
                                "description": "UUID of the task to complete",
                            },
                        },
                        "required": ["task_id"],
                    },
                },
            },
            {
                "type": "function",
                "function": {
                    "name": "uncomplete_task",
                    "description": "Mark a completed task as not completed (reopen it)",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "task_id": {
                                "type": "string",
                                "description": "UUID of the task to reopen",
                            },
                        },
                        "required": ["task_id"],
                    },
                },
            },
        ]

    def execute_tool(self, tool_name: str, arguments: dict) -> str:
        """
        Execute a tool by name with given arguments.

        Args:
            tool_name: Name of the tool to execute
            arguments: Tool arguments as a dictionary

        Returns:
            Tool result as string
        """
        tool_map = {
            "add_task": self.add_task,
            "list_tasks": self.list_tasks,
            "get_task": self.get_task,
            "update_task": self.update_task,
            "delete_task": self.delete_task,
            "complete_task": self.complete_task,
            "uncomplete_task": self.uncomplete_task,
        }

        tool_func = tool_map.get(tool_name)
        if not tool_func:
            return f"Error: Unknown tool '{tool_name}'"

        try:
            return tool_func(**arguments)
        except TypeError as e:
            return f"Error: Invalid arguments for {tool_name}: {str(e)}"
        except Exception as e:
            return f"Error executing {tool_name}: {str(e)}"


def create_mcp_tools(user_id: UUID, session: Session) -> TodoMCPTools:
    """
    Factory function to create user-scoped MCP tools.

    This is the main entry point for creating MCP tools for a request.
    Each request gets a fresh instance with user_id bound via closure.

    Args:
        user_id: UUID of the authenticated user (from JWT)
        session: SQLModel database session

    Returns:
        TodoMCPTools instance scoped to the user
    """
    return TodoMCPTools(user_id, session)
